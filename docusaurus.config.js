// @ts-check
// Note: type annotations allow type checking and IDEs autocompletion

const replacementPlugin = require("./src/remark/replacement").default;

import { themes as prismThemes } from "prism-react-renderer";

const fs = require("fs");
const path = require("path");

// Get all versions from the versioned_docs directory
const apiFolder = (version) => {
  const apiFolders = {
    "version-0.8": "api",
    "version-0.9": "api",
    "version-1.0": "api",
    "version-2.0": "api-reference",
  };

  return apiFolders[version] || "rollups-apis";
};

const versionsDir = path.join(__dirname, "cartesi-rollups_versioned_docs");
const versions = fs
  .readdirSync(versionsDir)
  .filter((dir) => dir.startsWith("version-"));

const openApiDocsConfig = versions.reduce((config, version) => {
  config[`${version}-backEndApi`] = {
    specPath: path.join(
      versionsDir,
      version,
      apiFolder(version),
      "rollup.yaml"
    ),
    outputDir: path.join(versionsDir, version, apiFolder(version), "rollup"),
    sidebarOptions: {
      groupPathsBy: "tag",
    },
  };

  config[`${version}-frontEndApi`] = {
    specPath: path.join(
      versionsDir,
      version,
      apiFolder(version),
      "inspect.yaml"
    ),
    outputDir: path.join(versionsDir, version, apiFolder(version), "inspect"),
  };

  return config;
}, {});

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: "Cartesi Documentation",
  tagline: "Any code. Ethereum's security.",
  // url/baseUrl default to production (AWS Amplify @ docs.cartesi.io). PR-preview
  // builds override them via env vars to publish under a GitHub Pages sub-path
  // (https://<owner>.github.io/<repo>/pr-preview/pr-<N>/). The vars are unset for
  // local builds and on Amplify, so production behavior is unchanged.
  url: process.env.DOCS_URL || "https://docs.cartesi.io",
  baseUrl: process.env.DOCS_BASE_URL || "/",
  trailingSlash: true,
  onBrokenLinks: "ignore",
  onBrokenMarkdownLinks: "throw",
  favicon: "img/favicon.ico",
  organizationName: "cartesi", // Usually your GitHub org/user name.
  projectName: "cartesi", // Usually your repo name.
  scripts: ["/js/index.js"],
  headTags: [
    {
      tagName: 'link',
      attributes: {
        rel: 'alternate',
        type: 'text/plain',
        href: '/llms.txt',
      },
    },
  ],
  // markdown: { format: "md" }, // NOTE: Use this to disable MDX and use MD instead
  presets: [
    [
      "classic",

      /** @type {import('@docusaurus/preset-classic').Options} */
      {
        docs: {
          path: "docs",
          routeBasePath: "/",
          sidebarPath: require.resolve("./sidebars.js"),
          docItemComponent: "@theme/ApiItem",
          // Please change this to your repo.
          editUrl: "https://github.com/cartesi/docs/tree/develop",

          remarkPlugins: [replacementPlugin],
          admonitions: {
            keywords: [
              "note",
              "tip",
              "danger",
              "info",
              "caution",
              "goal",
              "troubleshoot",
            ],
          },
          showLastUpdateTime: true,
        },
        theme: {
          customCss: require.resolve("./src/css/custom.css"),
        },
        gtag: {
          trackingID: "GTM-NGX36B79",
          anonymizeIP: true,
        },

        googleTagManager: {
          containerId: "GTM-NGX36B79",
        },
        sitemap: {
          changefreq: "weekly",
          priority: 0.5,
          ignorePatterns: ["/tags/**"],
          filename: "sitemap.xml",
        },
      },
    ],
  ],

  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      typesense: {
        typesenseCollectionName: "cartesi_1724150916",

        typesenseServerConfig: {
          nodes: [
            {
              host: "rjh5fcveu4z3l7oqp-1.a1.typesense.net",
              port: 443,
              protocol: "https",
            },
          ],
          apiKey: "FMbnaJ3rp6NHGCzzi6obgDTDy2lGoAiv",
        },

        // Optional: Typesense search parameters: https://typesense.org/docs/0.24.0/api/search.html#search-parameters
        typesenseSearchParameters: {},

        // Optional
        contextualSearch: true,
      },
      hotjar: {
        applicationId: "3103959",
      },
      image: "img/social-card-2026.jpg",
      navbar: {
        logo: {
          alt: "Cartesi Logo",
          src: "img/logo.svg",
          srcDark: "img/logo_dark.svg",
          height: "52px",
        },
        items: [
          // {
          //   type: "dropdown",
          //   label: "Tools",
          //   position: "left",
          //   items: [
          //     {
          //       label: "NoNodo",
          //       href: "https://github.com/gligneul/nonodo/blob/main/README.md",
          //     },
          //     { label: "Cartesi Scan", href: "https://cartesiscan.io/" },
          //   ],
          // },
          // {
          //   type: "dropdown",
          //   label: "Learn",
          //   position: "left",
          //   items: [
          //     {
          //       label: "Free Udemy Course",
          //       href: "https://www.udemy.com/course/the-cartesi-dapp-developer-masterclass",
          //     },
          //     // {
          //     //   label: "Cartesi Machine",
          //     //   href: "/machine/",
          //     // },
          //   ],
          // },
          {
            label: "Get Started",
            to: "/get-started",
            activeBaseRegex: "^/get-started",
            position: "left",
          },
          {
            label: "Rollups",
            to: "/cartesi-rollups/2.0",
            activeBaseRegex: "^/cartesi-rollups",
            position: "left",
          },
          {
            label: "Fraud Proofs",
            to: "/fraud-proofs",
            activeBaseRegex: "^/fraud-proofs",
            position: "left",
          },
          {
            label: "App Sequencer",
            to: "/app-sequencer",
            activeBaseRegex: "^/app-sequencer",
            position: "left",
          },
          {
            type: "search",
            className: "navbar-search-custom",
            position: "right",
          },
          {
            to: "https://discord.gg/cWGbyFkQ2W",
            position: "right",
            className: "header-discord-link",
            "aria-label": "Discord",
          },
          {
            to: "https://github.com/cartesi/docs/",
            position: "right",
            className: "header-github-link",
            "aria-label": "GitHub repository",
          },
        ],
      },
      // announcementBar: {
      //   id: "mainnet",
      //   // content:
      //   //   'Cartesi Rollups is Mainnet Ready! {{balance}} in {{symbol}} is up for grabs... if you can <a href="https://honeypot.cartesi.io/" target="_blank" rel="noopener noreferrer">hack Cartesi Rollups</a>.',
      //   content:
      //     'Build your most ambitious dApp yet with Cartesi - grant applications open! <a href="https://bit.ly/49EE31V" target="_blank" rel="noopener noreferrer">APPLY NOW</a>',
      //   backgroundColor: "rgba(0, 0, 0, 0.7)",
      //   textColor: "#FFFFFF",
      //   isCloseable: true,
      // },
      footer: {
        links: [
          {
            title: "Ecosystem",
            items: [
              {
                label: "Cartesi",
                to: "https://cartesi.io/",
              },
              {
                label: "Our Whitepaper",
                to: "https://cartesi.io/cartesi_whitepaper.pdf",
              },
              {
                label: "Foundation Notice",
                to: "https://cartesi.io/foundation_notice.pdf",
              },
            ],
          },
          {
            title: "Developers",
            items: [
              {
                label: "Template dApp",
                to: "https://github.com/cartesi/rollups-examples/tree/main/custom-dapps",
              },
              {
                label: "Tech Articles",
                to: "https://medium.com/cartesi/tagged/tech",
              },
              {
                label: "Run a Node",
                to: "https://explorer.cartesi.io/staking",
              },
              {
                label: "CIP Process",
                to: "https://github.com/cartesi/cips",
              },
            ],
          },
          {
            title: "Github",
            items: [
              {
                label: "Rollups Examples",
                to: "https://github.com/cartesi/rollups-examples",
              },
              {
                label: "Machine Emulator",
                to: "https://github.com/cartesi/machine-emulator-tools",
              },
              {
                label: "Noether Node",
                to: "https://github.com/cartesi/noether",
              },
              {
                label: "Cartesi Compute Tutorials",
                to: "https://github.com/cartesi/compute-tutorials",
              },
            ],
          },
          {
            title: "Community",
            items: [
              {
                label: "Youtube",
                to: "https://www.youtube.com/c/Cartesiproject/videos",
              },
              {
                label: "Discord",
                to: "https://discord.gg/cWGbyFkQ2W",
              },
              {
                label: "Blog",
                to: "https://blog.cartesi.io/",
              },
              {
                label: "X",
                to: "https://www.x.com/cartesiproject",
              },
              {
                label: "Telegram",
                to: "https://t.me/cartesiannouncements",
              },
              {
                label: "Reddit",
                to: "https://www.reddit.com/r/cartesi/",
              },
              {
                label: "More",
                to: "https://linktr.ee/cartesi",
              },
            ],
          },
        ],
      },
      tableOfContents: {
        minHeadingLevel: 2,
        maxHeadingLevel: 2,
      },
      docs: {
        sidebar: {
          autoCollapseCategories: true,
        },
      },
      prism: {
        theme: prismThemes.github,
        darkTheme: prismThemes.dracula,
        additionalLanguages: ["lua"],
      },
    }),
  plugins: [
    require.resolve("./plugins/serve-markdown.js"),
    require.resolve("./plugins/copy-page-button"),
    [
      "@docusaurus/plugin-content-docs",
      {
        id: "cartesi-rollups",
        path: "cartesi-rollups",
        routeBasePath: "cartesi-rollups",
        // sidebarPath: require.resolve("./sidebarsRollups.js"),
        editUrl: "https://github.com/cartesi/docs/tree/main",
        // docLayoutComponent: "@theme/DocRoot",
        // docRootComponent: "@theme/DocPage",
        docItemComponent: "@theme/ApiItem",
        includeCurrentVersion: false,
        lastVersion: "2.0",
        admonitions: {
          keywords: [
            "note",
            "tip",
            "danger",
            "info",
            "caution",
            "goal",
            "troubleshoot",
          ],
        },
        versions: {
          "2.0": {
            label: "2.0 alpha",
            path: "2.0",
            banner: "unreleased",
          },
          "1.5": {
            label: "1.5",
            path: "1.5",
            // 1.5 is still the stable release (`latest` CLI on npm), so it
            // gets no "unmaintained" banner although 2.0 alpha is the default
            banner: "none",
          },
        },
        showLastUpdateTime: true,
      },
    ],
    [
      '@docusaurus/plugin-client-redirects',
      {
        redirects: [
          {
            from: '/cartesi-rollups',      // the old/base route
            to:   '/cartesi-rollups/2.0/', // the new route to redirect to
          },
          {
            from: "/app-sequencer/operations/configuration",
            to: "/app-sequencer/operations/setup-and-running/",
          },
          {
            from: "/app-sequencer/operations/flush-mempool",
            to: "/app-sequencer/operations/orchestration/",
          },
          {
            from: "/app-sequencer/foundations",
            to: "/app-sequencer/",
          },
          {
            from: "/app-sequencer/foundations/architecture",
            to: "/app-sequencer/overview/architecture/",
          },
          {
            from: "/app-sequencer/foundations/trust-model",
            to: "/app-sequencer/overview/trust-model/",
          },
          {
            from: "/app-sequencer/foundations/glossary",
            to: "/app-sequencer/overview/glossary/",
          },
          {
            from: "/app-sequencer/usage/application-requirements",
            to: "/app-sequencer/usage/application-trait-reference/",
          },
        ],
      },
    ],
    async function AddTailwindCss(context, options) {
      return {
        name: "docusaurus-tailwindcss",
        configurePostCss(postcssOptions) {
          postcssOptions.plugins.push(require("tailwindcss"));
          postcssOptions.plugins.push(require("autoprefixer"));
          return postcssOptions;
        },
      };
    },
    [
      "docusaurus-plugin-openapi-docs",
      {
        id: "apiDocs",
        docsPluginId: "cartesi-rollups",
        config: openApiDocsConfig,
      },
    ],

    [
      "@graphql-markdown/docusaurus",
      /** @type {import('@graphql-markdown/types').ConfigOptions} */
      {
        schema: "cartesi-rollups/rollups-apis/typeDefs.graphql",
        rootPath: "cartesi-rollups", // docs will be generated under './docs/swapi' (rootPath/baseURL)
        baseURL: "api/graphql",
      },
    ],
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'get-started',
        path: 'get-started',
        routeBasePath: 'get-started', 
        sidebarPath: require.resolve('./sidebarsGetStarted.js'),
        editUrl: 'https://github.com/cartesi/docs/tree/develop',
        showLastUpdateTime: true,
        docItemComponent: "@theme/ApiItem",
      },
    ],
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'fraud-proofs',
        path: 'fraud-proofs',
        routeBasePath: 'fraud-proofs', 
        sidebarPath: require.resolve('./sidebarsFraudProofs.js'),
        editUrl: 'https://github.com/cartesi/docs/tree/develop',
        showLastUpdateTime: true,
        docItemComponent: "@theme/ApiItem",
      },
    ],
    [
      "@docusaurus/plugin-content-docs",
      {
        id: "app-sequencer",
        path: "app-sequencer",
        routeBasePath: "app-sequencer",
        sidebarPath: require.resolve("./sidebarsAppSequencer.js"),
        editUrl: "https://github.com/cartesi/docs/tree/develop",
        showLastUpdateTime: true,
        docItemComponent: "@theme/ApiItem",
      },
    ],
  ],
  themes: [
    "docusaurus-theme-openapi-docs",
    "docusaurus-theme-search-typesense",
  ],
};

module.exports = config;
