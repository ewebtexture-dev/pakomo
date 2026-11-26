export const videoUploadLimit = 50 * 1024 * 1024;
export const videoUploadExtensions = ['mp4','webm','mov','m4v','mkv','avi','3gp','3g2','ogv','mpeg','mpg','wmv','flv','ts','mts','m2ts'];
export const videoUploadAccept = videoUploadExtensions.map(ext=>'.'+ext).join(',');
