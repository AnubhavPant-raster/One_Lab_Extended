import {
  Component,
  HostBinding,
  OnDestroy,
  OnInit,
  ViewChild,
} from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { MatPaginator, PageEvent } from "@angular/material/paginator";
import { MatSnackBar } from "@angular/material/snack-bar";
import { Router } from "@angular/router";
import { debounceTime, distinctUntilChanged, Subject, takeUntil } from "rxjs";
import { HttpCoreApiService } from "src/app/supporting_files/shared/services/common/http-core-api.service";
import { PaginationService } from "src/app/supporting_files/shared/services/common/pagination.service";
import { FilterDataService } from "src/app/supporting_files/shared/services/filter-data-share.service";
import { RoleService } from "src/app/supporting_files/shared/services/role.service";
import { lisBaseUrl } from "src/app/supporting_files/shared/util/constants";
import { AbstractMastersDirective } from "../../masters/base/abstract-masters.directive";
import { RasterInit } from "../../masters/base/raster-init";
import { MyErrorStateMatcher } from "../../masters/base/error-state-matcher";
import { HttpParams } from "@angular/common/http";
import { LinkResampleDialogComponent } from "../link-resample-dialog/link-resample-dialog.component";

@Component({
  selector: "app-link-resampling",
  templateUrl: "./link-resampling.component.html",
  styleUrls: ["./link-resampling.component.scss"],
})
export class LinkResamplingComponent
  extends AbstractMastersDirective
  implements OnInit, OnDestroy
{
  @HostBinding("class.full-height")
  fullHeight = true;

  @ViewChild(MatPaginator)
  paginator!: MatPaginator;

  public rasterInit!: RasterInit;
  public matcher = new MyErrorStateMatcher();

  /*
   * Backend returns List<PhlebotomistSampleDTO>.
   * Therefore we keep the complete response here.
   */
  public allSamples: any[] = [];

  /*
   * Only the current page is displayed in the table.
   */
  public displayedSamples: any[] = [];

  /*
   * Local loading flag.
   *
   * IMPORTANT:
   * Do NOT call this "loading" because AbstractMastersDirective
   * already has a loading Observable.
   */
  public isLoading = false;

  public totalElements = 0;

  public pageSize = 25;
  public pageIndex = 0;

  public displayedColumns: string[] = [
    "id",
    "createdTime",
    "sampleNumber",
    "labNumber",
    "uhid",
    "patientName",
    "gender",
    "age",
    "resample-reason",
    "action",
  ];

  /*
   * GET API
   */
  private pendingWorklistUrl = lisBaseUrl + "get-resample-samples";

  /*
   * PUT API
   */
  private collectSampleUrl = lisBaseUrl + "collect-phlebotomist-sample";

  /*
   * Filter form specific to Phlebotomy.
   */
  public filterForm!: FormGroup;

  /*
   * Priority values supported by the frontend.
   *
   * If your database uses a different priority range,
   * change these values accordingly.
   */
  public priorityList = [
    { value: 0, label: "Routine" },
    { value: 1, label: "Urgent" },
    { value: 2, label: "Stat" },
  ];
  /*
   * Backend specifically supports:
   *
   * status=not_collected
   * status=collected
   *
   * We can add numeric statuses later if required.
   */
  public statusList = [
    {
      value: "not_collected",
      label: "Not Collected",
    },
    {
      value: "collected",
      label: "Collected",
    },
  ];

  /*
   * Backend-supported sorting:
   *
   * priority
   * date
   * patientName
   */
  public sortBy = "date";
  public sortDirection = "desc";

  private destroy$ = new Subject<void>();

  constructor(
    private coreApiService: HttpCoreApiService,
    public matSnackBar: MatSnackBar,
    public dialog: MatDialog,
    public router: Router,
    public formBuilder: FormBuilder,
    private paginationService: PaginationService,
    private filterDataService: FilterDataService,
    private roleService: RoleService,
  ) {
    super(coreApiService, paginationService, matSnackBar, dialog, formBuilder);
  }

  ngOnInit(): void {
    /*
     * Initialize the existing date filter.
     */
    this.filterUtil.setTodayDateAsInitialDate();

    /*
     * Phlebotomy-specific filters.
     */
    this.filterForm = this.formBuilder.group({
      searchText: [""],
      priority: [null],
      status: [null],
    });

    /*
     * Initial API call.
     */
    this.loadSamples();

    /*
     * Search / priority / status changes.
     *
     * debounceTime prevents an API request for every
     * single character typed into the search box.
     */
    this.filterForm.valueChanges
      .pipe(
        debounceTime(400),
        distinctUntilChanged(
          (previous, current) =>
            JSON.stringify(previous) === JSON.stringify(current),
        ),
        takeUntil(this.destroy$),
      )
      .subscribe(() => {
        this.pageIndex = 0;

        if (this.paginator) {
          this.paginator.firstPage();
        }

        this.loadSamples();
      });

    /*
     * Listen separately to the existing date filter.
     *
     * filterForm and historyFilterFormGroup are two
     * different FormGroups.
     */
    this.filterUtil.historyFilterFormGroup.valueChanges
      .pipe(debounceTime(100), takeUntil(this.destroy$))
      .subscribe(() => {
        this.pageIndex = 0;

        if (this.paginator) {
          this.paginator.firstPage();
        }

        this.loadSamples();
      });
  }

  /**
   * We intentionally do not call AbstractMastersDirective's
   * pagination initialization because this API returns
   * List<PhlebotomistSampleDTO>, not Spring Page<DTO>.
   */
  public loadSamples(): void {
    this.isLoading = true;

    let params = new HttpParams();

    const filterValue = this.filterForm.value;

    /*
     * ==========================
     * SEARCH
     * ==========================
     *
     * Backend:
     * searchText
     *
     * Backend searches:
     * patient name
     * UHID
     * lab number
     * sample number
     */
    const searchText = filterValue.searchText?.toString().trim();

    if (searchText) {
      params = params.set("searchText", searchText);
    }

    /*
     * ==========================
     * PRIORITY
     * ==========================
     */
    if (
      filterValue.priority !== null &&
      filterValue.priority !== undefined &&
      filterValue.priority !== ""
    ) {
      params = params.set("priority", String(filterValue.priority));
    }

    /*
     * ==========================
     * STATUS
     * ==========================
     */
    if (
      filterValue.status !== null &&
      filterValue.status !== undefined &&
      filterValue.status !== ""
    ) {
      params = params.set("status", String(filterValue.status));
    }

    /*
     * ==========================
     * DATE
     * ==========================
     *
     * We only take fromDate and toDate from the
     * existing FilterUtil.
     *
     * We deliberately don't pass unrelated filters
     * such as billCanceled, department, location, etc.
     */
    const dateParams = this.filterUtil.getHistoryFiltersParams(
      this.filterUtil.historyFilters,
    );

    const fromDate = dateParams.get("fromDate");
    const toDate = dateParams.get("toDate");

    if (fromDate) {
      params = params.set("fromDate", String(fromDate).substring(0, 10));
    }

    if (toDate) {
      params = params.set("toDate", String(toDate).substring(0, 10));
    }

    /*
     * ==========================
     * SORT
     * ==========================
     *
     * Backend does NOT expect:
     *
     * sort=priority,asc
     *
     * It expects:
     *
     * sortBy=priority
     * sortDirection=asc
     */
    params = params.set("sortBy", this.sortBy);

    params = params.set("sortDirection", this.sortDirection);

    console.log("Phlebotomy API params:", params.toString());

    this.coreApiService
      .searchByPageable(this.pendingWorklistUrl, params)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: any[]) => {
          console.log("Phlebotomy API response:", response);

          this.allSamples = Array.isArray(response) ? response : [];

          this.totalElements = this.allSamples.length;

          /*
           * Backend already performs sorting.
           * We only slice the returned list for
           * frontend pagination.
           */
          this.updateDisplayedSamples();

          this.isLoading = false;
        },

        error: (error: any) => {
          console.error("Error loading phlebotomist samples:", error);

          this.allSamples = [];
          this.displayedSamples = [];
          this.totalElements = 0;

          this.isLoading = false;

          this.matSnackBar.open(
            "Unable to load phlebotomist samples.",
            "Close",
            {
              duration: 3000,
            },
          );
        },
      });
  }

  /**
   * Local pagination.
   *
   * Backend returns the entire List, so we slice
   * the response on the frontend.
   */
  private updateDisplayedSamples(): void {
    const startIndex = this.pageIndex * this.pageSize;

    const endIndex = startIndex + this.pageSize;

    this.displayedSamples = this.allSamples.slice(startIndex, endIndex);
  }

  /**
   * Angular Material paginator.
   */
  public onPageChange(event: PageEvent): void {
    this.pageIndex = event.pageIndex;

    this.pageSize = event.pageSize;

    this.updateDisplayedSamples();
  }

  /**
   * Change sorting.
   *
   * Backend supports:
   *
   * date
   * priority
   * patientName
   */
  public changeSort(sortBy: string, sortDirection: string): void {
    this.sortBy = sortBy;
    this.sortDirection = sortDirection;

    this.pageIndex = 0;

    if (this.paginator) {
      this.paginator.firstPage();
    }

    this.loadSamples();
  }

  /**
   * Reset Phlebotomy filters.
   */
  public resetFilters(): void {
    /*
     * Reset our own filters without triggering
     * unnecessary intermediate API calls.
     */
    this.filterForm.reset(
      {
        searchText: "",
        priority: null,
        status: null,
      },
      {
        emitEvent: false,
      },
    );

    /*
     * Reset existing date filter.
     *
     * This will update the date controls.
     */
    this.filterUtil.historyFilterFormGroup.reset(undefined, {
      emitEvent: false,
    });

    this.filterUtil.setTodayDateAsInitialDate();

    this.sortBy = "date";
    this.sortDirection = "desc";

    this.pageIndex = 0;

    if (this.paginator) {
      this.paginator.firstPage();
    }

    this.loadSamples();
  }

  /**
   * Convert numeric status from backend
   * into readable text.
   *
   * Backend:
   *
   * 0 = Sample Collected
   * 1 = Sample Partial Results Ready
   * 2 = Sample Results Ready
   * 3 = Sample Partial Results Confirmed
   * 4 = Sample Results Confirmed
   * 5 = Sample Results Printed
   * 6 = Sample Results Delivered
   * 7 = Sample Disposed
   * 8 = Cancelled
   * 9 = Sample Rejected
   *
   * NULL = Not Collected
   */
  public getStatusLabel(status: number | null | undefined): string {
    if (status === null || status === undefined) {
      return "Not Collected";
    }

    const statusMap: {
      [key: number]: string;
    } = {
      0: "Collected",

      1: "Sample Partial Results Ready",

      2: "Sample Results Ready",

      3: "Sample Partial Results Confirmed",

      4: "Sample Results Confirmed",

      5: "Sample Results Printed",

      6: "Sample Results Delivered",

      7: "Sample Disposed",

      8: "Cancelled",

      9: "Sample Rejected",
    };

    return statusMap[status] ?? "Unknown";
  }

  /**
   * CSS class for status badge.
   */
  public getStatusClass(status: number | null | undefined): string {
    if (status === null || status === undefined) {
      return "status-not-collected";
    }

    switch (status) {
      case 0:
        return "status-collected";

      case 8:
        return "status-cancelled";

      case 9:
        return "status-rejected";

      default:
        return "status-default";
    }
  }

  /**
   * A sample can be collected only when its
   * current status is NULL.
   *
   * Backend's "not_collected" condition:
   *
   * lps.status IS NULL
   */
  public canCollect(sample: any): boolean {
    return sample && (sample.status === null || sample.status === undefined);
  }

  /**
   * Collect sample.
   *
   * Backend:
   *
   * PUT /api/collect-phlebotomist-sample/{sampleId}
   */
  public collectSample(sample: any): void {
    if (!sample || !sample.sampleId) {
      return;
    }

    if (!this.canCollect(sample)) {
      return;
    }

    const url = `${this.collectSampleUrl}/${sample.sampleId}`;

    console.log("Collecting sample:", sample.sampleId);

    this.isLoading = true;

    this.coreApiService.update(
      url,
      {},

      // SUCCESS
      () => {
        this.matSnackBar.open("Sample collected successfully.", "Close", {
          duration: 3000,
        });

        /*
         * Reload the list.
         *
         * Backend changes:
         * status NULL → 0
         */
        this.loadSamples();
      },

      // ERROR
      (error: any) => {
        console.error("Error collecting sample:", error);

        this.isLoading = false;

        this.matSnackBar.open("Unable to collect sample.", "Close", {
          duration: 3000,
        });
      },
    );
  }

  public sortColumn(column: string): void {
    if (this.sortBy === column) {
      // Toggle direction
      this.sortDirection = this.sortDirection === "asc" ? "desc" : "asc";
    } else {
      // First click on a new column
      this.sortBy = column;
      this.sortDirection = "asc";
    }

    // this.pageIndex = 0;

    // if (this.paginator) {
    //   this.paginator.firstPage();
    // }

    this.loadSamples();
  }

  /**
   * Track table rows by sample ID.
   */
  public trackBySampleId(index: number, element: any): number {
    return element.sampleId;
  }

  public onCollectionChange(event: any, sample: any): void {
    // We only want to process checking the checkbox
    if (!event.checked) {
      return;
    }

    if (!sample || !sample.sampleId) {
      return;
    }

    // Already collected
    if (sample.status === 0) {
      return;
    }

    const url = `${this.collectSampleUrl}/${sample.sampleId}`;

    this.isLoading = true;

    this.coreApiService.update(
      url,
      {},
      () => {
        this.matSnackBar.open("Sample collected successfully.", "Close", {
          duration: 3000,
        });

        this.loadSamples();
      },
      (error: any) => {
        console.error("Error collecting sample:", error);

        // Uncheck it again if API fails
        event.source.checked = false;

        this.isLoading = false;

        this.matSnackBar.open("Unable to collect sample.", "Close", {
          duration: 3000,
        });
      },
    );
  }

  public openLinkResampleDialog(sample: any): void {
    if (!sample) {
      return;
    }

    const dialogRef = this.dialog.open(LinkResampleDialogComponent, {
      width: "600px",
      disableClose: true,
      data: {
        oldSampleId: sample.sampleId,
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
       
      }
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
