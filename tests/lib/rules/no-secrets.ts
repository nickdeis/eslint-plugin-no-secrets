import P from "../../../src/regexes";
import { HIGH_ENTROPY, PATTERN_MATCH } from "../../../src/utils";
import RULE_TESTERS from "./rule-testers";
import { rules } from "../../../src/index";
import type { RuleTester } from "eslint10";
type RuleTestRunArgs = Parameters<InstanceType<typeof RuleTester>["run"]>;
type RuleTestConfig = RuleTestRunArgs[2];
type RuleDef = RuleTestRunArgs[1];

const noSecrets = rules["no-secrets"] as RuleDef;

const STRING_TEST = `
const NOT_A_SECRET = "I'm not a secret, I think";
`;

const IMPORT_REQUIRE_TEST = `
const webpackFriendlyConsole = require('./config/webpack/webpackFriendlyConsole')
`;

const TEMPLATE_TEST =
  "const NOT_A_SECRET = `A template that isn't a secret. ${1+1} = 2`";

const SECRET_STRING_TEST = `
const A_SECRET = "ZWVTjPQSdhwRgl204Hc51YCsritMIzn8B=/p9UyeX7xu6KkAGqfm3FJ+oObLDNEva";
`;

const SECRET_LOWERCASE_STRING = `
const A_LOWERCASE_SECRET = "zwvtjpqsdhwrgl204hc51ycsritmizn8b=/p9uyex7xu6kkagqfm3fj+oobldneva";
`;

const A_BEARER_TOKEN = `
const A_BEARER_TOKEN = "AAAAAAAAAAAAAAAAAAAAAMLheAAAAAAA0%2BuSeid%2BULvsea4JtiGRiSDSJSI%3DEUifiRBkKG5E2XzMDjRfl76ZC9Ub0wnz4XsNiRVBChTYbJcE3F";
`;

const IN_AN_OBJECT = `
const VAULT = {
  token:"baaaaaaaaaaaaaaaaaaaamlheaaaaaaa0%2buseid%2bulvsea4jtigrisdsjsi%3deuifirbkkg5e2xzmdjrfl76zc9ub0wnz4xsnirvbchtybjce3f"
}
`;

const CSS_CLASSNAME = `
const CSS_CLASSNAME = "hey-it-s-a-css-class-not-a-secret and-neither-this-one";
`;
const IGNORE_CONTENT_TEST = `
const BASE64_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=";
`;

const IMPORT_TEST = `
import {x} from "ZWVTjPQSdhwRgl204Hc51YCsritMIzn8B=/p9UyeX7xu6KkAGqfm3FJ+oObLDNEva";
`;

const IGNORE_VAR_TEST = `const NOT_A_SECRET = "ZWVTjPQSdhwRgl204Hc51YCsritMIzn8B=/p9UyeX7xu6KkAGqfm3FJ+oObLDNEva";`;

const IGNORE_FIELD_TEST = `
const VAULT = {
  NOT_A_SECRET:"ZWVTjPQSdhwRgl204Hc51YCsritMIzn8B=/p9UyeX7xu6KkAGqfm3FJ+oObLDNEva"
};

`;

const IGNORE_CLASS_FIELD_TEST = `
class A {
  constructor(){
    this.secret = "ZWVTjPQSdhwRgl204Hc51YCsritMIzn8B=/p9UyeX7xu6KkAGqfm3FJ+oObLDNEva";
  }
}
`;

const IS_REALLY_A_NAMESPACE_TEST = `
const NAMESPACE_CLASSNAME = 'Validation.JSONSchemaValidationUtilsImplFactory';
`;

const COMMENTS_TEST = `
// const password = "ZWVTjPQSdhwRgl204Hc51YCsritMIzn8B=/p9UyeX7xu6KkAGqfm3FJ+oObLDNEva";
const password = "";
`;

/**
 * Test to make sure regular expressions aren't triggered by the entropy check
 */
const REGEX_TESTS = [
  P["Slack Token"],
  P["AWS API Key"],
  P["Facebook Oauth"],
  P["Twitter Oauth"],
  P["Password in URL"],
].map((regexp) => ({
  code: `const REGEXP = \`${regexp.source}\``,
  options: [],
}));

const HIGH_ENTROPY_MSG = {
  messageId: HIGH_ENTROPY,
};
const PATTERN_MATCH_MSG = {
  messageId: PATTERN_MATCH,
};

const PATTERN_MATCH_TESTS = [
  P["Google (GCP) Service-account"],
  P["RSA private key"],
].map((regexp) => ({
  code: `const REGEXP = \`${regexp.source}\``,
  options: [],
  errors: [PATTERN_MATCH_MSG],
}));

const IMPORT_TEST_LEGACY = {
  code: IMPORT_TEST,
  options: [{ ignoreModules: true }],
  parserOptions: { sourceType: "module", ecmaVersion: 7 },
};

const IMPORT_TEST_FLAT = {
  code: IMPORT_TEST,
  options: [{ ignoreModules: true }],
  languageOptions: { sourceType: "module", ecmaVersion: 7 },
};

const SCHEMA_VALIDATION_TESTS = [];

export function createTests(flatConfig = false): RuleTestConfig {
  return {
    valid: [
      {
        code: ``,
        options: [{ tolerance: 5 }],
      },
      {
        code: STRING_TEST,
        options: [],
      },
      {
        code: TEMPLATE_TEST,
        options: [],
      },
      {
        code: IMPORT_REQUIRE_TEST,
        options: [],
      },
      {
        code: CSS_CLASSNAME,
        options: [],
      },
      {
        code: IGNORE_CONTENT_TEST,
        options: [{ ignoreContent: [/^ABC/] }],
      },
      {
        code: IGNORE_CONTENT_TEST,
        options: [{ ignoreContent: "^ABC" }],
      },
      {
        //Property
        code: IGNORE_FIELD_TEST,
        options: [{ ignoreIdentifiers: [/NOT_A_SECRET/] }],
      },
      flatConfig ? IMPORT_TEST_FLAT : IMPORT_TEST_LEGACY,
      {
        //VariableDeclarator
        code: IGNORE_VAR_TEST,
        options: [{ ignoreIdentifiers: "NOT_A_SECRET" }],
      },
      {
        code: IS_REALLY_A_NAMESPACE_TEST,
        options: [{ additionalDelimiters: ["."] }],
      },
      {
        code: IS_REALLY_A_NAMESPACE_TEST,
        options: [{ ignoreCase: true }],
      },
      {
        // a standard pattern replaced by an additional one isn't checked anymore
        code: `const KEY = "AKIAIOSFODNN7EXAMPLE";`,
        options: [{ additionalRegexes: { "AWS API Key": "AKIA-TEST" } }],
      },
    ].concat(REGEX_TESTS),
    invalid: [
      {
        code: SECRET_STRING_TEST,
        options: [],
        errors: [HIGH_ENTROPY_MSG],
      },
      {
        code: A_BEARER_TOKEN,
        options: [],
        errors: [HIGH_ENTROPY_MSG],
      },
      {
        code: IN_AN_OBJECT,
        options: [],
        errors: [HIGH_ENTROPY_MSG],
      },
      {
        code: `
          const BASIC_AUTH_HEADER =  "Authorization: Basic QWxhZGRpbjpPcGVuU2VzYW1l"
        `,
        options: [
          {
            additionalRegexes: {
              "Basic Auth": "Authorization: Basic [A-Za-z0-9+/=]*",
            },
          },
        ],
        errors: [HIGH_ENTROPY_MSG, PATTERN_MATCH_MSG],
      },
      {
        // a standard pattern replaced by an additional one is still checked, with its new value
        code: `const KEY = "AKIA-TEST";`,
        options: [{ additionalRegexes: { "AWS API Key": "AKIA-TEST" } }],
        errors: [
          {
            messageId: PATTERN_MATCH,
            data: { name: "AWS API Key", match: "AKIA-TEST" },
          },
        ],
      },
      {
        // the standard and the additional patterns are reported in the same order as before
        code: `const KEYS = "Authorization: Basic abc -----BEGIN RSA PRIVATE KEY-----";`,
        options: [
          {
            additionalRegexes: {
              "Basic Auth": "Authorization: Basic [A-Za-z0-9+/=]*",
            },
          },
        ],
        errors: [
          {
            messageId: PATTERN_MATCH,
            data: {
              name: "RSA private key",
              match: "-----BEGIN RSA PRIVATE KEY-----",
            },
          },
          {
            messageId: PATTERN_MATCH,
            data: {
              name: "Basic Auth",
              match: "Authorization: Basic abc",
            },
          },
        ],
      },
      {
        code: SECRET_LOWERCASE_STRING,
        errors: [HIGH_ENTROPY_MSG],
      },
      {
        code: COMMENTS_TEST,
        errors: [HIGH_ENTROPY_MSG],
      },
    ].concat(PATTERN_MATCH_TESTS),
  };
}

RULE_TESTERS.forEach(([version, ruleTester]) => {
  ruleTester.run("no-secrets", noSecrets, createTests(9 <= version));
});
