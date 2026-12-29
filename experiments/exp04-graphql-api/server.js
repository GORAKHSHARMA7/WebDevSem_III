const express = require('express');
const { graphqlHTTP } = require('express-graphql');
const { buildSchema } = require('graphql');

const app = express();
const PORT = process.env.PORT || 4000;

const books = [
  { id: '1', title: 'Clean Code', author: 'Robert C. Martin' },
  { id: '2', title: 'Eloquent JavaScript', author: 'Marijn Haverbeke' }
];
let nextId = 3;

// GraphQL Schema
const schema = buildSchema(`
  type Book {
    id: ID!
    title: String!
    author: String!
  }

  type Query {
    hello: String!
    books: [Book!]!
    book(id: ID!): Book
  }

  type Mutation {
    addBook(title: String!, author: String!): Book!
  }
`);

// Root Resolver
const root = {
  hello: () => 'Hello from GraphQL API!',
  books: () => books,
  book: ({ id }) => books.find((b) => b.id === id),
  addBook: ({ title, author }) => {
    const newBook = { id: String(nextId++), title, author };
    books.push(newBook);
    return newBook;
  }
};

app.use(
  '/graphql',
  graphqlHTTP({
    schema,
    rootValue: root,
    graphiql: true
  })
);

app.listen(PORT, () => {
  console.log(`Basic GraphQL API running at http://localhost:${PORT}/graphql`);
});
