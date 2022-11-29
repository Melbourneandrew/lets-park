const Property = require("../models/Property.js");

module.exports = async function GetProperties(req, res) {
  let searchTerm = req.query.search;
  let batches = req.query.batches;
  if (searchTerm == null) searchTerm = "";
  console.log(
    "Searching properties for: " +
      searchTerm +
      " batch number " +
      batches
  );
  try {
    const searchExp = new RegExp(searchTerm);

    let matchingProperties = await Property.find({
      name: { $regex: searchExp },
    })
      .limit(batches * 10)
      .lean();

    matchingProperties = matchingProperties.slice(
      (batches - 1) * 10
    );
    return res
      .status(200)
      .json({ results: matchingProperties });
  } catch (error) {
    console.log(error);
    return res.status(400).json({ e: error });
  }
};
