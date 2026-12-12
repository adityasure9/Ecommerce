const Products = require("./models/productsSchema");
const productsdata = require("./constant/productsdata");

// Upsert the catalog by product id, so restarts keep existing _ids.
const DefaultData = async () => {
  await Products.bulkWrite(
    productsdata.map(product => ({
      updateOne: {
        filter: { id: product.id },
        update: { $set: product },
        upsert: true
      }
    }))
  );
};

module.exports = DefaultData;
