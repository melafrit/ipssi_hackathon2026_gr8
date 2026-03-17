const path = require("path");
const fs = require("fs");

function bronze(data) {

    const fileName = getFileName(data.document);

    const bronze = {
        document: data.document,
        text: data.text
    };

    const filePath = path.join(__dirname, "bronze", `${fileName}.json`);

    fs.writeFileSync(filePath, JSON.stringify(bronze, null, 2));

    console.log("Bronze créé :", filePath);
    return filePath;
}

function silver(data, extractedData) {

    const fileName = getFileName(data.document);

    const silver = {
        document: data.document,
        data: extractedData
    };

    const filePath = path.join(__dirname, "silver", `${fileName}.json`);

    fs.writeFileSync(filePath, JSON.stringify(silver, null, 2));

    console.log("Silver créé :", filePath);
    return filePath;
}

function gold(documentName, silver) {

    const cleanedData = {};

    Object.entries(silver).forEach(([key, value]) => {

        if (
            value !== null &&
            value !== undefined &&
            value !== "" &&
            !(typeof value === "object" && Object.keys(value).length === 0)
        ) {
            cleanedData[key] = value;
        }

    });

    const fileName = getFileName(documentName);

    const filePath = path.join(__dirname, "gold", `${fileName}.json`);

    fs.writeFileSync(filePath, JSON.stringify(cleanedData, null, 2));

    console.log("Gold créé :", filePath);
    return filePath;
}

function getFileName(documentName){
    return documentName.replace(/\.[^/.]+$/, "");
}

function runPipeline(ocrData, extractedData) {
    const bronzeResult = bronze(ocrData);
    const silverResult = silver(ocrData, extractedData);
    const goldResult = gold(ocrData.document, silverResult.data);

    return {bronze : bronzeResult, silver : silverResult, gold : goldResult};
}

module.exports = {
    runPipeline
};