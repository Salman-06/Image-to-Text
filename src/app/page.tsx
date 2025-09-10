'use client';

import { useState } from 'react';
import type { ChangeEvent } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Header } from '@/components/header';
import ImageUploader from '@/components/image-uploader';
import DataTable from '@/components/data-table';
import { extractTableAction } from '@/app/actions';

export type TableData = Record<string, string>[];

export default function Home() {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageData, setImageData] = useState<string | null>(null);
  const [extractedData, setExtractedData] = useState<TableData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 4 * 1024 * 1024) { // 4MB limit for GenAI
        toast({
          variant: 'destructive',
          title: 'Image too large',
          description: 'Please upload an image smaller than 4MB.',
        });
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        const previewUrl = reader.result as string;
        setImagePreview(previewUrl);

        // For Genkit, we need to ensure the data URI has the correct format
        const base64String = previewUrl.split(',')[1];
        const mimeType = file.type;
        const dataUri = `data:${mimeType};base64,${base64String}`;
        setImageData(dataUri);
      };
      reader.readAsDataURL(file);
      setExtractedData(null);
      setError(null);
    }
  };

  const handleExtractData = async () => {
    if (!imageData) {
      toast({
        variant: 'destructive',
        title: 'No Image',
        description: 'Please upload an image first.',
      });
      return;
    }

    setIsLoading(true);
    setError(null);
    setExtractedData(null);

    const result = await extractTableAction(imageData);
    
    if (result.error) {
      setError(result.error);
      toast({
        variant: 'destructive',
        title: 'Extraction Failed',
        description: result.error,
      });
    } else if (result.data && result.data.length > 0) {
      setExtractedData(result.data);
      toast({
        title: 'Extraction Successful',
        description: 'Table data has been extracted.',
      });
    } else {
      const noDataError = 'No table data could be extracted from the image. Please try a clearer image or a different angle.';
      setError(noDataError);
      toast({
        variant: 'destructive',
        title: 'No Data Found',
        description: noDataError,
      });
    }

    setIsLoading(false);
  };
  
  const clearImage = () => {
    setImagePreview(null);
    setImageData(null);
    setExtractedData(null);
    setError(null);
  }

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Header />
      <main className="flex-1 container mx-auto p-4 md:p-8 flex flex-col items-center">
        <div className="w-full max-w-4xl space-y-8">
          <ImageUploader
            imagePreview={imagePreview}
            onImageChange={handleImageChange}
            onExtractData={handleExtractData}
            onClearImage={clearImage}
            isLoading={isLoading}
          />
          <DataTable
            data={extractedData}
            setData={setExtractedData}
            isLoading={isLoading}
            error={error}
          />
        </div>
      </main>
    </div>
  );
}
