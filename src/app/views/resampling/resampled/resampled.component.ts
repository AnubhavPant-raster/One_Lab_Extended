import {
  Component,
  HostBinding,
  OnDestroy,
  OnInit,
  ViewChild,
} from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import {
  MatPaginator,
  PageEvent,
} from "@angular/material/paginator";
import { MatSnackBar } from "@angular/material/snack-bar";
import { Router } from "@angular/router";
import {
  debounceTime,
  distinctUntilChanged,
  Subject,
  takeUntil,
} from "rxjs";

import { HttpParams } from "@angular/common/http";

import { HttpCoreApiService } from "src/app/supporting_files/shared/services/common/http-core-api.service";
import { PaginationService } from "src/app/supporting_files/shared/services/common/pagination.service";
import { lisBaseUrl } from "src/app/supporting_files/shared/util/constants";

import { AbstractMastersDirective } from "../../masters/base/abstract-masters.directive";
import { RasterInit } from "../../masters/base/raster-init";
import { MyErrorStateMatcher } from "../../masters/base/error-state-matcher";

@Component({
  selector: "app-resampled",
  templateUrl: "./resampled.component.html",
  styleUrls: ["./resampled.component.scss"],
})
export class ResampledComponent
  extends AbstractMastersDirective
  implements OnInit, OnDestroy
{
  @HostBinding("class.full-height")
  fullHeight = true;

  @ViewChild(MatPaginator)
  paginator!: MatPaginator;

  public rasterInit!: RasterInit;

  public matcher = new MyErrorStateMatcher();

  // =====================================================
  // DATA
  // =====================================================

  public allSamples: any[] = [];

  public displayedSamples: any[] = [];

  public isLoading = false;

  // =====================================================
  // PAGINATION
  // =====================================================

  public totalElements = 0;

  public pageSize = 25;

  public pageIndex = 0;

  // =====================================================
  // TABLE COLUMNS
  // =====================================================

  public displayedColumns: string[] = [
    "id",
    "oldLabNumber",
    "oldSampleNumber",
    "oldStatus",
    "newLabNumber",
    "newSampleNumber",
    "newStatus",
  ];

  // =====================================================
  // SEARCH FORM
  // =====================================================

  public filterForm!: FormGroup;

  // =====================================================
  // API
  // =====================================================

  private resampledUrl =
    lisBaseUrl + "resampled/linked";

  // =====================================================
  // DESTROY
  // =====================================================

  private destroy$ = new Subject<void>();

  constructor(
    private coreApiService: HttpCoreApiService,
    public matSnackBar: MatSnackBar,
    public dialog: MatDialog,
    public router: Router,
    public formBuilder: FormBuilder,
    private paginationService: PaginationService,
  ) {
    super(
      coreApiService,
      paginationService,
      matSnackBar,
      dialog,
      formBuilder
    );
  }

  // =====================================================
  // INIT
  // =====================================================

  ngOnInit(): void {

    /*
     * Use the SAME date-range initialization
     * as your existing OneLab pages.
     */
    this.filterUtil.setTodayDateAsInitialDate();

    // Search form
    this.filterForm = this.formBuilder.group({
      searchText: [""],
    });

    // Initial API call
    this.loadResampledSamples();

    /*
     * Search
     */
    this.filterForm
      .valueChanges
      .pipe(
        debounceTime(400),
        distinctUntilChanged(
          (previous, current) =>
            JSON.stringify(previous) ===
            JSON.stringify(current)
        ),
        takeUntil(this.destroy$)
      )
      .subscribe(() => {

        this.pageIndex = 0;

        if (this.paginator) {
          this.paginator.firstPage();
        }

        this.loadResampledSamples();
      });

    /*
     * DATE RANGE
     *
     * This is the same pattern as your
     * LinkResamplingComponent.
     */
    this.filterUtil.historyFilterFormGroup
      .valueChanges
      .pipe(
        debounceTime(100),
        takeUntil(this.destroy$)
      )
      .subscribe(() => {

        this.pageIndex = 0;

        if (this.paginator) {
          this.paginator.firstPage();
        }

        this.loadResampledSamples();
      });
  }

  // =====================================================
  // LOAD DATA
  // =====================================================

  public loadResampledSamples(): void {

    this.isLoading = true;

    let params = new HttpParams();

    /*
     * ==============================================
     * SEARCH
     * ==============================================
     */

    const searchText =
      this.filterForm
        .get("searchText")
        ?.value
        ?.toString()
        .trim();

    if (searchText) {
      params = params.set(
        "searchText",
        searchText
      );
    }

    /*
     * ==============================================
     * DATE RANGE
     * ==============================================
     *
     * Use the SAME FilterUtil used by
     * your existing pages.
     */

    const dateParams =
      this.filterUtil.getHistoryFiltersParams(
        this.filterUtil.historyFilters
      );

    const fromDate =
      dateParams.get("fromDate");

    const toDate =
      dateParams.get("toDate");

    if (fromDate) {
      params = params.set(
        "fromDate",
        String(fromDate).substring(0, 10)
      );
    }

    if (toDate) {
      params = params.set(
        "toDate",
        String(toDate).substring(0, 10)
      );
    }

    console.log(
      "Resampled API params:",
      params.toString()
    );

    /*
     * ==============================================
     * API
     * ==============================================
     */

    this.coreApiService
      .searchByPageable(
        this.resampledUrl,
        params
      )
      .pipe(
        takeUntil(this.destroy$)
      )
      .subscribe({

        next: (response: any[]) => {

          console.log(
            "Resampled API response:",
            response
          );

          this.allSamples =
            Array.isArray(response)
              ? response
              : [];

          this.totalElements =
            this.allSamples.length;

          this.updateDisplayedSamples();

          this.isLoading = false;
        },

        error: (error: any) => {

          console.error(
            "Error loading resampled samples:",
            error
          );

          this.allSamples = [];

          this.displayedSamples = [];

          this.totalElements = 0;

          this.isLoading = false;

          this.matSnackBar.open(
            "Unable to load resampled samples.",
            "Close",
            {
              duration: 3000,
            }
          );
        },
      });
  }

  // =====================================================
  // PAGINATION
  // =====================================================

  private updateDisplayedSamples(): void {

    const startIndex =
      this.pageIndex *
      this.pageSize;

    const endIndex =
      startIndex +
      this.pageSize;

    this.displayedSamples =
      this.allSamples.slice(
        startIndex,
        endIndex
      );
  }

  public onPageChange(
    event: PageEvent
  ): void {

    this.pageIndex =
      event.pageIndex;

    this.pageSize =
      event.pageSize;

    this.updateDisplayedSamples();
  }

  // =====================================================
  // RESET
  // =====================================================

  public resetFilters(): void {

    /*
     * Reset search.
     */
    this.filterForm.reset(
      {
        searchText: "",
      },
      {
        emitEvent: false,
      }
    );

    /*
     * Reset the SAME OneLab date filter.
     */
    this.filterUtil.historyFilterFormGroup.reset(
      undefined,
      {
        emitEvent: false,
      }
    );

    this.filterUtil.setTodayDateAsInitialDate();

    this.pageIndex = 0;

    if (this.paginator) {
      this.paginator.firstPage();
    }

    this.loadResampledSamples();
  }

  // =====================================================
  // ROUTER OUTLET
  // =====================================================

  public resetPage(): void {
    // Required by router-outlet.
  }

  // =====================================================
  // DESTROY
  // =====================================================

  ngOnDestroy(): void {

    this.destroy$.next();

    this.destroy$.complete();
  }
}