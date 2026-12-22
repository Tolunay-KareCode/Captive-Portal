import type { CropState } from './image';

/**
 * Kırpılmamış orijinaller localStorage'a sığmayacak kadar büyük olduğundan IndexedDB'de durur.
 * Böylece "Kırp" yeniden açıldığında kesilen kısımlar geri alınabilir.
 */
export interface CropRecord {
  source: string;
  state: CropState;
}

const KEEP_LAST = 20;
const idOf = (result: string) => `${result.length}:${result.slice(-80)}`;

function openStore(mode: IDBTransactionMode): Promise<IDBObjectStore> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('netpulse_captive_crops', 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore('crops', { autoIncrement: true }).createIndex('id', 'id');
    };
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const transaction = request.result.transaction('crops', mode);
      transaction.oncomplete = () => request.result.close();
      resolve(transaction.objectStore('crops'));
    };
  });
}

export async function saveCrop(result: string, record: CropRecord): Promise<void> {
  try {
    const store = await openStore('readwrite');
    const request = store.add({ id: idOf(result), ...record });
    request.onsuccess = () => {
      const oldest = Number(request.result) - KEEP_LAST;
      if (oldest > 0) store.delete(IDBKeyRange.upperBound(oldest));
    };
  } catch {
    // Orijinal saklanamazsa kırpma yine çalışır; yalnızca sonradan genişletilemez
  }
}

export async function findCrop(result: string): Promise<CropRecord | null> {
  try {
    const store = await openStore('readonly');
    return await new Promise((resolve) => {
      const request = store.index('id').openCursor(idOf(result), 'prev');
      request.onsuccess = () => resolve((request.result?.value as CropRecord | undefined) ?? null);
      request.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}
