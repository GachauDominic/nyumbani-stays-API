import type { Config } from "jest";

const config: Config = {
  transform: {
    "^.+\\.ts$": [
      "babel-jest",
      {
        presets: [
          [
            "@babel/preset-env",
            {
              targets: { node: "current" },
              modules: "commonjs",
            },
          ],
          "@babel/preset-typescript",
        ],
      },
    ],
  },
  testEnvironment: "node",
  verbose: true,
    collectCoverage: true,
    coverageDirectory: 'coverage',
    collectCoverageFrom: [`<rootDir>/src/**/*.ts`],

  testTimeout: 30000,
};
export default config;
