import { AsyncPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal
} from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import {
  Observable,
  combineLatest,
  debounceTime,
  distinctUntilChanged,
  filter,
  map,
  retry,
  startWith,
  switchMap
} from 'rxjs';

import { RedditImageSearchService } from './reddit-image-search.service';
import { ImageMetadata } from './types';

@Component({
  selector: 'app-reddit-search',
  templateUrl: './reddit-search.component.html',
  styleUrl: './reddit-search.component.scss',
  imports: [ReactiveFormsModule, AsyncPipe],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class RedditSearchComponent {
  protected readonly subReddits = signal([
    'aww',
    'wholesomememes',
    'mildlyinteresting',
    'awesome'
  ]);

  protected readonly subReddit = new FormControl(
    this.subReddits()[0],
    {
      nonNullable: true
    }
  );

  // start wih search term empty, and nonNullable to true to avoid null values in the search control
  protected readonly search = new FormControl('', {
    nonNullable: true
  });

  protected readonly results: Observable<ImageMetadata[]>;

  constructor() {
    const ris = inject(RedditImageSearchService);

    const validSubReddit = this.subReddit.valueChanges.pipe(
      startWith(this.subReddit.value)
    );

    // VALUECHANGES of search control will emit the search term on each keystroke.
    // will get called for each keystroke, so we need to optimize it by using debounceTime and distinctUntilChanged
    const validSearch = this.search.valueChanges.pipe(
      startWith(this.search.value),
      map(search => search.trim()),
      debounceTime(350), 
      // debounceTime(350): Wait for the user to stop typing for 350ms before emitting the search term, 
      // it will not search for each typed keyword if we are fast enough, but we are slow 
      // then it will search for each typed keyword, this is to optimize the search and 
      // reduce the number of API calls.
      distinctUntilChanged(),

      //distinctUntilChanged will only emit the search term if it has changed from the previous value, 
      // this is to avoid unnecessary API calls if the user types the same search term multiple times. 
      // if we increase the debounceTime to 1000ms, then it will wait for 1 second before emitting the search term, 
      // this will further reduce the number of API calls, but it will also increase the time it takes for the search results to appear, 
      // so we need to find a balance between debounceTime and user experience.
      filter(search => search !== '')
    );

    this.results = combineLatest([validSubReddit, validSearch]).pipe(
      // switchMap will cancel the previous search if a new search term is emitted,
      switchMap(([subReddit, search]) =>
        ris.search(subReddit, search).pipe(
          retry(3), // try 3 time before throwing an error, this is to handle transient errors like network issues or rate limiting, but it will not handle permanent errors like invalid subReddit or search term, so we need to handle those errors separately.
          
          // Clear previous entries while waiting
          startWith([]) 
          
          // startWith To always have an array emitted, even when waiting for the search results, 
          // this is to clear the previous search results while waiting for the new search results, 
          // so that the user doesn't see outdated results while waiting.
          //So in this example it will always have ImageMetadata[]even if its empty.
        )
      )
    );
  }
}
