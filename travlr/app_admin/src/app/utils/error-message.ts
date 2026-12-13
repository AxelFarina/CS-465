import { HttpErrorResponse } from '@angular/common/http';

// Turns a failed API call into a sentence for the page
export function errorMessage(error: HttpErrorResponse): string {
  if (error.status === 0) { // the API did not answer at all
    return 'The server is not available, please try again later';
  }
  return error.error?.message ?? 'Something went wrong, please try again';
}
