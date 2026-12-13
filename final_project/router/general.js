const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

// The service URL can be overridden when the application runs on another host or port.
const API_BASE_URL = process.env.API_BASE_URL || "http://localhost:5000";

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

// Internal data endpoint used by the Axios-based retrieval routes.
public_users.get('/api/books', (req, res) => {
  return res.status(200).json(books);
});

// Get all books using Axios and a Promise callback.
public_users.get('/', function (req, res) {
  axios.get(`${API_BASE_URL}/api/books`)
    .then(response => res.status(200).json(response.data))
    .catch(error => {
      console.error("Unable to retrieve books:", error.message);
      return res.status(500).json({ message: "Unable to retrieve books." });
    });
});

// Get book details based on ISBN using Axios and Promise callbacks.
public_users.get('/isbn/:isbn', function (req, res) {
  const isbn = req.params.isbn;

  axios.get(`${API_BASE_URL}/api/books`)
    .then(response => {
      const book = response.data[isbn];
      if (!book) {
        return res.status(404).json({ message: "Book not found for the supplied ISBN." });
      }
      return res.status(200).json(book);
    })
    .catch(error => {
      console.error("Unable to retrieve book by ISBN:", error.message);
      return res.status(500).json({ message: "Unable to retrieve book by ISBN." });
    });
});

// Get book details based on author using Axios and Promise callbacks.
public_users.get('/author/:author', function (req, res) {
  const author = req.params.author.trim().toLowerCase();

  axios.get(`${API_BASE_URL}/api/books`)
    .then(response => {
      const matchingBooks = Object.values(response.data).filter(
        book => book.author.toLowerCase() === author
      );
      if (matchingBooks.length === 0) {
        return res.status(404).json({ message: "No books found for the supplied author." });
      }
      return res.status(200).json(matchingBooks);
    })
    .catch(error => {
      console.error("Unable to retrieve books by author:", error.message);
      return res.status(500).json({ message: "Unable to retrieve books by author." });
    });
});

// Get book details based on title using Axios and Promise callbacks.
public_users.get('/title/:title', function (req, res) {
  const title = req.params.title.trim().toLowerCase();

  axios.get(`${API_BASE_URL}/api/books`)
    .then(response => {
      const matchingBooks = Object.values(response.data).filter(
        book => book.title.toLowerCase() === title
      );
      if (matchingBooks.length === 0) {
        return res.status(404).json({ message: "No books found for the supplied title." });
      }
      return res.status(200).json(matchingBooks);
    })
    .catch(error => {
      console.error("Unable to retrieve books by title:", error.message);
      return res.status(500).json({ message: "Unable to retrieve books by title." });
    });
});

// Get book reviews.
public_users.get('/review/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  const book = books[isbn];

  if (!book) {
    return res.status(404).json({ message: "Book not found" });
  }

  return res.status(200).json(book.reviews);
});

module.exports.general = public_users;
