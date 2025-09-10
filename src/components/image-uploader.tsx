'use client';

import type { ChangeEvent } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Upload, Loader2, X } from 'lucide-react';

interface ImageUploaderProps {
  imagePreview: string | null;
  onImageChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onExtractData: () => void;
  onClearImage: () => void;
  isLoading: boolean;
}

export default function ImageUploader({
  imagePreview,
  onImageChange,
  onExtractData,
  onClearImage,
  isLoading,
}: ImageUploaderProps) {
  return (
    <Card className="w-full no-print">
      <CardHeader>
        <CardTitle>1. Upload Your Table Image</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {imagePreview ? (
          <div className="relative group w-full max-w-md mx-auto aspect-video rounded-lg overflow-hidden border-2 border-dashed border-border">
            <Image
              src={imagePreview}
              alt="Uploaded table preview"
              fill
              style={{ objectFit: 'contain' }}
            />
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <Button size="icon" variant="destructive" onClick={onClearImage}>
                <X className="h-5 w-5" />
                <span className="sr-only">Clear image</span>
              </Button>
            </div>
          </div>
        ) : (
          <div className="w-full border-2 border-dashed border-border rounded-lg p-12 text-center">
            <label
              htmlFor="file-upload"
              className="flex flex-col items-center space-y-2 cursor-pointer text-muted-foreground hover:text-primary"
            >
              <Upload className="h-8 w-8" />
              <span>Click to upload or drag and drop</span>
              <p className="text-xs">PNG, JPG, or WEBP up to 4MB</p>
            </label>
            <Input
              id="file-upload"
              type="file"
              className="hidden"
              accept="image/png, image/jpeg, image/webp"
              onChange={onImageChange}
            />
          </div>
        )}
        <div className="flex justify-center">
          <Button
            onClick={onExtractData}
            disabled={!imagePreview || isLoading}
            size="lg"
          >
            {isLoading ? (
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            ) : (
              <Upload className="mr-2 h-5 w-5" />
            )}
            {isLoading ? 'Extracting...' : 'Extract Data'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
