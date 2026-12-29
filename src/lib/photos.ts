import { Directory, File, Paths } from 'expo-file-system';

const folder = 'recipe-photos';

/**
 * Copies a picked photo out of the cache, which the phone can empty at any time. Returns the file
 * name, because the full path of the app's folder changes with updates.
 */
export async function keepPhoto(uri: string) {
  const directory = new Directory(Paths.document, folder);
  if (!directory.exists) directory.create({ intermediates: true });
  const source = new File(uri);
  const name = `${Date.now()}${source.extension || '.jpg'}`;
  await source.copy(new File(directory, name));
  return name;
}

export const getPhotoUri = (photo: string) => new File(Paths.document, folder, photo).uri;
