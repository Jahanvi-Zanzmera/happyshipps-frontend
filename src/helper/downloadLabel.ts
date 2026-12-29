import { jsPDF } from "jspdf";

export const DownloadLabelAsPDF = async (
  labelUrl: string,
  fileName: string = 'postage_label.pdf'
) => {
  try {
    // Fetch the image from the label URL
    const response = await fetch(labelUrl);
    if (!response.ok) {
      throw new Error('Failed to fetch the image');
    }

    // Convert the response to Blob
    const blob = await response.blob();
    const imageUrl = URL.createObjectURL(blob); // Create object URL from Blob

    // Create a new jsPDF instance
    const doc = new jsPDF();

    // Add the image to the PDF (adjust the positioning and size as needed)
    doc.addImage(imageUrl, 'PNG', 10, 10, 180, 180); // The image is inserted at coordinates (10,10) with width=180 and height=180

    // Save the generated PDF
    doc.save(fileName);
  } catch (error) {
    console.error('Error downloading and converting image to PDF:', error);
    throw error; // Propagate error for parent to handle
  }
};
