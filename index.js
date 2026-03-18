const express = require("express");
const app = express();
const { Sequelize, DataTypes, UnknownConstraintError } = require("sequelize");
const port = process.env.PORT || 3000;

const sequelize = new Sequelize({
    dialect: "sqlite",
    storage: "./Database/server.sqlite",
    logging: false
});

const Book = sequelize.define("Book", {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
    },
    title: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    author: {
        type: DataTypes.STRING,
        defaultValue: "Unknown Author",
    },
    totalCopies: {
        type: DataTypes.INTEGER,
        defaultValue: 1,
    },
    isAvailable: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
    }
}, {
    timestamps: false
});

const User = sequelize.define("User", {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    email: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    phone: {
        type: DataTypes.STRING,
        allowNull: false,
    }
}, {
    timestamps: false
});

const Borrow = sequelize.define("Borrow", {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
    },
    userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: User,
            key: "id"
        }
    },
    bookId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: Book,
            key: "id"
        }
    },
    borrowDate: {
        type: DataTypes.DATE,
        defaultValue: sequelize.NOW,
        allowNull: false
    },
    returnDate: {
        type: DataTypes.DATE,
        allowNull: false
    }
},{
    timestamps: false
});

Book.hasMany(Borrow, { foreignKey: "bookId" });
Borrow.belongsTo(Book, { foreignKey: "bookId" });

User.hasMany(Borrow, { foreignKey: "userId" });
Borrow.belongsTo(User, { foreignKey: "userId" });

sequelize.sync().then(() => {
    console.log("Database & tables created!");
})
.catch((error) => {
    console.error("Unable to create database:", error);
});

app.use(express.json());

app.post("/users", async (req, res) => {
    const body = req.body;
    if (!body.name || !body.email || !body.phone) {
        return res.status(400).json({ error: "Name, email, and phone are required" });
    }
    if (body.name.length < 3) {
        return res.status(400).json({ error: "Name must be at least 3 characters long" });
    }
    if (body.phone.length < 10 || body.phone.length > 10) {
        return res.status(400).json({ error: "Phone number must be at least 10 digits long" });
    }
    try {
        const user = await User.create(body);
        return res.status(201).json(user);
    } catch (error) {
        return res.status(500).json({ error: "Failed to create user" });
    }
});

app.get('/users', async (req, res) => {
    try {
        const users = await User.findAll();
        return res.json(users);
    } catch (error) {
        return res.status(500).json({ error: "Failed to retrieve users" });
    }
});

app.get("/users/:id", async (req, res) => {
    try {
        const user = await User.findByPk(req.params.id);
        if (!user) return res.status(404).json({ error: "User not found" });
        return res.json(user);
    } catch (error) {
        return res.status(500).json({ error: "Failed to retrieve user" });
    }
});

app.put("/users/:id", async (req, res) => {
    const userId = req.params.id;
    const body = req.body;
    if (!body.name || !body.email || !body.phone) {
        return res.status(400).json({ error: "Name, email, and phone are required" });
    }
    if (body.name.length < 3) {
        return res.status(400).json({ error: "Name must be at least 3 characters long" });
    }
    if (body.phone.length < 10 || body.phone.length > 10) {
        return res.status(400).json({ error: "Phone number must be at least 10 digits long" });
    }
    try {
        const user = await User.findByPk(userId);
        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }
        await User.update(body, { where: { id: userId } });

        return res.json({ message: "User updated successfully" });
    } catch (error) {
        return res.status(500).json({ error: "Failed to update user" });
    }
});

app.delete("/users/:id", async (req, res) => {
    const userId = req.params.id;
    try {
        const user = await User.findByPk(userId);
        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }
        await User.destroy({ where: { id: userId } });

        return res.json({ message: "User deleted successfully" });
    } catch (error) {
        return res.status(500).json({ error: "Failed to delete user" });
    }
});
// --------------------------------------
app.post("/books", async (req, res) => {
    const body = req.body;
    if (!body.title || !body.author || !body.totalCopies) {
        return res.status(400).json({ error: "Title, author, and total copies are required" });
    }
    try {
        const book = await Book.create(body);
        return res.status(201).json(book);
    } catch (error) {
        return res.status(500).json({ error: "Failed to create book" });
    }
});

app.get('/books', async (req, res) => {
    try {
        const books = await Book.findAll();
        return res.json(books);
    } catch (error) {
        return res.status(500).json({ error: "Failed to retrieve books" });
    }
});

app.get("/books/:id", async (req, res) => {
    try {
        const book = await Book.findByPk(req.params.id);
        if (!book) return res.status(404).json({ error: "Book not found" });
        return res.json(book);
    } catch (error) {
        return res.status(500).json({ error: "Failed to retrieve book" });
    }
});

app.put("/books/:id", async (req, res) => {
    const bookId = req.params.id;
    const body = req.body;
    if (!body.title || !body.author || !body.totalCopies) {
        return res.status(400).json({ error: "Title, author, and total copies are required" });
    }
    try {
        const book = await Book.findByPk(bookId);
        if (!book) {
            return res.status(404).json({ error: "Book not found" });
        }
        await Book.update(body, { where: { id: bookId } });

        return res.json({ message: "Book updated successfully" });
    } catch (error) {
        return res.status(500).json({ error: "Failed to update book" });
    }
});
6
app.delete("/books/:id", async (req, res) => {
    const bookId = req.params.id;
    try {
        const book = await Book.findByPk(bookId);
        if (!book) {
            return res.status(404).json({ error: "Book not found" });
        }
        await Book.destroy({ where: { id: bookId } });

        return res.json({ message: "Book deleted successfully" });
    } catch (error) {
        return res.status(500).json({ error: "Failed to delete book" });
    }
});

// --------------------------------------

app.post("/library/:userId/borrow/:bookId", async (req, res) => {
    const bookId = req.params.bookId;
    const userId = req.params.userId;
    try{
        const user = await User.findByPk(userId);
        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }

        const book = await Book.findByPk(bookId);

        if (!book) {
            return res.status(404).json({ error: "Book not found" });
        }

        if (!book.isAvailable) {
            return res.status(400).json({ error: "Book is not available for borrowing" });
        }

        if (book.totalCopies < 1) {
            return res.status(400).json({ error: "No copies of the book are available for borrowing" });
        }

        await Borrow.create({
            userId: user.id,
            bookId: book.id,
            borrowDate: new Date(),
            returnDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)
        });

        await Book.update({ 
            totalCopies: book.totalCopies - 1, 
            isAvailable: book.totalCopies - 1 > 0 
        }, { where: { id: bookId } });

        return res.json({ message: "Book borrowed successfully" });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: "Failed to borrow book" });
    }
});

app.get("/library/:userId/borrowed", async (req, res) => {
    const userId = req.params.userId;

    try {
        const user = await User.findByPk(userId);
        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }
        const borrowedBooks = await Borrow.findAll({
            where: { userId },
            include: [
                {
                    model: Book,
                    attributes: ["title", "author"]
                },
                {
                    model: User,
                    attributes: ["name"]
                }
            ]
        });
        return res.json([...borrowedBooks.map(borrow => ({
            bookTitle: borrow.Book.title,
            bookAuthor: borrow.Book.author,
            borrowDate: borrow.borrowDate,
            returnDate: borrow.returnDate,
            borrowerName: borrow.User.name
        }))]);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: "Failed to retrieve borrowed books" });
    }
});

app.get("/library/books/:bookId/borrowers", async (req, res) => {
    const bookId = req.params.bookId;
    try{
        const book = await Book.findByPk(bookId);
        if (!book) {
            return res.status(404).json({ error: "Book not found" });
        }
        const borrowers = await Borrow.findAll({
            where: { bookId: bookId },
            include: [
                {
                    model: User,
                    attributes: ["name"]
                }
            ]
        });
        return res.json({
            bookTitle: book.title,
            borrowers: [
                ...borrowers.map(
                    (borrow) => {
                        return {
                            borrowerName: borrow.User.name,
                            borrowDate: borrow.borrowDate,
                            returnDate: borrow.returnDate
                        }
                    }
                )
            ]
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: "Failed to retrieve borrowers" });
    }
});

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});