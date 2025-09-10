'use server';

import { extractTableData } from '@/ai/flows/extract-table-data-from-image';

// A simple type guard to check if an object has a 'message' property
function isErrorWithMessage(error: unknown): error is { message: string } {
    return (
        typeof error === 'object' &&
        error !== null &&
        'message' in error &&
        typeof (error as any).message === 'string'
    );
}

// Function to find an array of objects within a nested structure
function findArrayOfObjects(data: any): Record<string, string>[] | null {
  if (Array.isArray(data) && data.every(item => typeof item === 'object' && item !== null && !Array.isArray(item))) {
    return data as Record<string, string>[];
  }
  if (typeof data === 'object' && data !== null) {
    for (const key in data) {
      const result = findArrayOfObjects(data[key]);
      if (result) {
        return result;
      }
    }
  }
  return null;
}


export async function extractTableAction(photoDataUri: string) {
  try {
    const response = await extractTableData({ photoDataUri });
    const rawData = response.tableData;

    if (!rawData || rawData.trim() === '') {
        return { error: 'The model returned no data. The image might be unclear or not contain a table.' };
    }

    // Sometimes the model wraps the JSON in markdown backticks
    const cleanedData = rawData.replace(/^```json\n?/, '').replace(/```$/, '');

    try {
        const parsedJson = JSON.parse(cleanedData);
        const extractedArray = findArrayOfObjects(parsedJson);

        if (!extractedArray || extractedArray.length === 0) {
            return { error: 'Extracted data is not a valid table structure.' };
        }
        
        return { data: extractedArray };
    } catch (parseError) {
        console.error('JSON parsing error:', parseError);
        return { error: 'Failed to parse the extracted table data. The model may have returned an invalid format.' };
    }
  } catch (error) {
    console.error('Error in extractTableAction:', error);
    if (isErrorWithMessage(error)) {
        return { error: error.message };
    }
    return { error: 'An unknown error occurred during table extraction.' };
  }
}
