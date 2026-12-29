# Experiment 4: Basic GraphQL API with `express-graphql`

Sets up a basic GraphQL API using Express and `express-graphql` with GraphiQL enabled.

## Setup & Run

```bash
npm install
npm start
```

Open `http://localhost:4000/graphql`.

## Sample Queries

```graphql
query {
  hello
  books {
    id
    title
    author
  }
}
```

```graphql
mutation {
  addBook(title: "You Don't Know JS", author: "Kyle Simpson") {
    id
    title
    author
  }
}
```
