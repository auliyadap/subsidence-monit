const { Parser } = require("json2csv");

module.exports = (data, filename, res) => {
  const json2csv = new Parser({
    quote: '',          // hilangkan tanda kutip
    escapedQuote: '',   // hilangkan escape quote
  });

  const csv = json2csv.parse(data);

  res.header("Content-Type", "text/csv");
  res.attachment(filename);
  return res.send(csv);
};
