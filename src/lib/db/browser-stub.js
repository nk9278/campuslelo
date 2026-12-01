// Browser stand-in for the MySQL driver. Some shared modules that client components import also
// contain (lazy) database calls that only ever run on the server; next.config aliases "mysql2" to this
// file for browser bundles so the Node-only driver is never shipped to the browser.
function serverOnly() {
  throw new Error("The database can only be used on the server")
}
const stub = { createPool: serverOnly, createConnection: serverOnly }
module.exports = stub
module.exports.default = stub
