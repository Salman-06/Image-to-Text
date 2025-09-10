'use client';

import { useState, useEffect } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { Printer, Download, Terminal } from 'lucide-react';
import type { TableData } from '@/app/page';

interface DataTableProps {
  data: TableData | null;
  setData: Dispatch<SetStateAction<TableData | null>>;
  isLoading: boolean;
  error: string | null;
}

const LoadingSkeleton = () => (
  <Card>
    <CardHeader>
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-4 w-64 mt-2" />
    </CardHeader>
    <CardContent className="space-y-4">
      <div className="space-y-2">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>
    </CardContent>
  </Card>
);

const EmptyState = () => (
  <div className="no-print">
    <Card className="flex items-center justify-center h-64 border-dashed">
      <div className="text-center text-muted-foreground">
        <h3 className="text-lg font-semibold">Ready for Extraction</h3>
        <p>Your extracted table data will appear here.</p>
      </div>
    </Card>
  </div>
);


export default function DataTable({ data, setData, isLoading, error }: DataTableProps) {
  const [tableData, setTableData] = useState(data);

  useEffect(() => {
    setTableData(data);
  }, [data]);

  const handleInputChange = (rowIndex: number, header: string, value: string) => {
    if (!tableData) return;
    const newData = [...tableData];
    newData[rowIndex] = { ...newData[rowIndex], [header]: value };
    setTableData(newData);
    setData(newData); // Also update parent state
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadCsv = () => {
    if (!tableData || tableData.length === 0) return;

    const headers = Object.keys(tableData[0]);
    const csvRows = [
      headers.join(','),
      ...tableData.map(row =>
        headers.map(header => `"${String(row[header] || '').replace(/"/g, '""')}"`).join(',')
      ),
    ];

    const csvContent = csvRows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.href) {
      URL.revokeObjectURL(link.href);
    }
    link.href = URL.createObjectURL(blob);
    link.download = `table_data_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  if (isLoading) {
    return <LoadingSkeleton />;
  }
  
  if (error) {
    return (
      <Alert variant="destructive" className="no-print">
        <Terminal className="h-4 w-4" />
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  if (!tableData) {
    return <EmptyState />;
  }

  const headers = Object.keys(tableData[0] || {});

  return (
    <Card className="w-full print-card">
      <CardHeader className="flex flex-row items-center justify-between no-print">
        <div>
          <CardTitle>2. Review and Edit Data</CardTitle>
          <CardDescription>Your extracted data is now in an editable table.</CardDescription>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleDownloadCsv}>
            <Download className="mr-2 h-4 w-4" />
            Download CSV
          </Button>
          <Button onClick={handlePrint}>
            <Printer className="mr-2 h-4 w-4" />
            Print
          </Button>
        </div>
      </CardHeader>
      <CardContent className="print-card-content">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                {headers.map((header) => (
                  <TableHead key={header}>{header}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {tableData.map((row, rowIndex) => (
                <TableRow key={rowIndex}>
                  {headers.map((header) => (
                    <TableCell key={`${rowIndex}-${header}`}>
                      <Input
                        type="text"
                        value={row[header] || ''}
                        onChange={(e) => handleInputChange(rowIndex, header, e.target.value)}
                        className="w-full min-w-[150px]"
                      />
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
