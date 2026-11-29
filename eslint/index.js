// The single entry point for every ESLint flat config this package ships.
//
// Consumers destructure what they need — `const { base, products } =
// require("@md-code/config/eslint")` — so the config file names are never part of the
// public API. Each value is the module's own array, unchanged: spreading it into
// a config file behaves exactly like requiring the file did before.
//
// A module is loaded on first `require` of this file, so importing `base` also
// pulls in the product rules' dependencies. That is a few hundred kilobytes in a
// devDependency, and it keeps the entry point a plain object instead of a getter
// dance.
//
// There is no architecture entry: the architecture rule is a plain ESLint plugin
// that a repository wires in its OWN config (`configs.with(...)` on the plugin).
// This package knows nothing about that tool.
"use strict";

module.exports = {
	base: require("./base.js"),
	browser: require("./browser.js"),
	next: require("./next.js"),
	node: require("./node.js"),
	products: require("./products.js"),
	reactNative: require("./react-native.js"),
};
