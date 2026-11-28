import { File, Paths } from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

/** A4 in points, the paper most of the app's languages print on. */
const PAGE = { width: 595, height: 842 };
const MARGIN = 40;

/**
 * Prints the report to a PDF and opens the share sheet, where the parent can
 * save it to Files or send it on. Resolves once the sheet is dismissed.
 */
export async function shareSleepReportPdf(html: string, fileName: string): Promise<void> {
  if (!(await Sharing.isAvailableAsync())) throw new Error('Sharing is unavailable');
  const { uri } = await Print.printToFileAsync({
    html,
    ...PAGE,
    margins: { top: MARGIN, right: MARGIN, bottom: MARGIN, left: MARGIN },
  });
  // The printed file gets a random name; the saved copy should say what it is.
  const named = new File(Paths.cache, fileName);
  await new File(uri).move(named, { overwrite: true });
  await Sharing.shareAsync(named.uri, { UTI: 'com.adobe.pdf', mimeType: 'application/pdf' });
}
