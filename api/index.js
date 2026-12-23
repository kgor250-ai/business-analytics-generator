const { app, initializeSystem } = require('../backend/server');

let initPromise = null;

module.exports = async (req, res) => {
  if (!initPromise) {
    initPromise = initializeSystem().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  await initPromise;
  return app(req, res);
};
