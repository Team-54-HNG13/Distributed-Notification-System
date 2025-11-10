module.exports = {
  preset: null,
  testEnvironment: "node",
  transform: {
    '^.+\\.js$': 'babel-jest',
  },
  verbose: true,
  transformIgnorePatterns: [
    "node_modules/(?!(supertest)/)"
  ],
};
