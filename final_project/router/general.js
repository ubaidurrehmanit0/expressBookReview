const express = require('express');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();


public_users.post("/register", (req, res) => {
  const { username, password } = req.body || {};

  if (!username || !password) {
    return res.status(400).json({ message: "Username and password are required." });
  }

  if (isValid(username)) {
    return res.status(409).json({ message: "User already exists!" });
  }

  users.push({ username, password });
  return res.status(200).json({ message: "User successfully registered. Now you can login." });
});

// Get the book list available in the shop
public_users.get('/', function (req, res) {
  Promise.resolve(books)
    .then(allBooks => res.status(200).json(allBooks))
    .catch(() => res.status(500).json({ message: "Unable to retrieve books." }));
});

// Get book details based on ISBN
public_users.get('/isbn/:isbn', function (req, res) {
  Promise.resolve(books)
    .then(bookCollection => {
      const book = bookCollection[req.params.isbn];
      if (!book) {
        return res.status(404).json({ message: "Book not found" });
      }
      return res.status(200).json(book);
    })
    .catch(() => res.status(500).json({ message: "Unable to retrieve book." }));
});
  
// Get book details based on author
public_users.get('/author/:author', function (req, res) {
  const author = decodeURIComponent(req.params.author).toLowerCase();
  Promise.resolve(books)
    .then(bookCollection => {
      const matchingBooks = Object.values(bookCollection).filter(
        book => book.author.toLowerCase() === author
      );
      return res.status(200).json(matchingBooks);
    })
    .catch(() => res.status(500).json({ message: "Unable to retrieve books by author." }));
});

// Get all books based on title
public_users.get('/title/:title', function (req, res) {
  const title = decodeURIComponent(req.params.title).toLowerCase();
  Promise.resolve(books)
    .then(bookCollection => {
      const matchingBooks = Object.values(bookCollection).filter(
        book => book.title.toLowerCase() === title
      );
      return res.status(200).json(matchingBooks);
    })
    .catch(() => res.status(500).json({ message: "Unable to retrieve books by title." }));
});

//  Get book review
public_users.get('/review/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  const book = books[isbn];

  if (!book) {
    return res.status(404).json({ message: "Book not found" });
  }

  return res.status(200).json(book.reviews);
});

module.exports.general = public_users;
