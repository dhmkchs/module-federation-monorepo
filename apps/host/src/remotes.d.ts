// Type contracts for the federated remotes. No top-level import/export here so
// these stay ambient module declarations. In a real setup they can be generated
// from the remotes' exposed types (@module-federation dts plugin) or shared via
// the packages/* workspace.
declare module "product_a/App" {
  const App: import("react").ComponentType;
  export default App;
}
declare module "product_b/App" {
  const App: import("react").ComponentType;
  export default App;
}
declare module "product_c/App" {
  const App: import("react").ComponentType;
  export default App;
}
