import path from "path";

/** Next to the database, so a new version of the site never touches the files. */
export const pdfDir = path.join(process.cwd(), "data", "catalogs");

export const PDF_MAX_BYTES = 150 * 1024 * 1024;
