const Products = require("./models/productsSchema");
// Seed catalog: prices are whole US dollars; images live in client/public/products.
// The client's demo mode reads the same file.
const productsdata = require("./constant/productsdata.json");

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
