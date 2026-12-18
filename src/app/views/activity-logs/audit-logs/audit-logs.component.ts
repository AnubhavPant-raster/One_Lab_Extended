
import { Component, OnDestroy, OnInit } from "@angular/core";
import {
  Subject,
  debounceTime,
  distinctUntilChanged,
  takeUntil,
} from "rxjs";

import {
  ActivityLog,
  ActivityLogPage,
  ActivityLogService,
} from "../activity-logs.service";

import { PageEvent } from "@angular/material/paginator";

@Component({
  selector: "app-audit-logs",
  templateUrl: "./audit-logs.component.html",
  styleUrls: ["./audit-logs.component.scss"],
})
export class AuditLogsComponent implements OnInit, OnDestroy {
  loading = false;
  errorMessage = "";

  logs: ActivityLog[] = [];

  currentPage = 0;
  pageSize = 25;
  pageIndex = 0;
  totalElements = 0;
  totalPages = 0;

  searchText = "";
  appliedSearch = "";

  private searchSubject = new Subject<string>();
  private destroy$ = new Subject<void>();

  displayedColumns: string[] = [
    "id",
    "createdAt",
    "username",
    "activityType",
    "moduleName",
    "actionDescription",
    "patientName",
    "patientUhid",
    "billNumber",
    "ipAddress",
    "oldValue",
    "newValue",
    "status",
    "errorDetails",
  ];

  constructor(
    private activityLogService: ActivityLogService
  ) {}

  ngOnInit(): void {
    this.searchSubject
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        takeUntil(this.destroy$)
      )
      .subscribe((value) => {
        this.appliedSearch = value.trim();
        this.currentPage = 0;
        this.pageIndex = 0;
        this.loadActivityLogs();
      });

    this.loadActivityLogs();
  }

  onSearchTextChange(value: string): void {
    this.searchSubject.next(value);
  }

  loadActivityLogs(): void {
    this.loading = true;
    this.errorMessage = "";

    this.activityLogService
      .getAllActivityLogs(
        this.currentPage,
        this.pageSize,
        this.appliedSearch
      )
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: ActivityLogPage) => {
          this.logs = response.content ?? [];
          this.totalElements = response.totalElements ?? 0;
          this.totalPages = response.totalPages ?? 0;

          this.currentPage = response.number ?? 0;
          this.pageIndex = this.currentPage;
          this.pageSize = response.size ?? this.pageSize;

          this.loading = false;
        },
        error: (error) => {
          console.error("Unable to load audit logs:", error);

          this.errorMessage =
            error?.error?.message ||
            "Unable to load audit logs. Please try again.";

          this.loading = false;
        },
      });
  }

  onPageChange(event: PageEvent): void {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.currentPage = event.pageIndex;

    this.loadActivityLogs();
  }

  clearSearch(): void {
    this.searchText = "";
    this.appliedSearch = "";
    this.currentPage = 0;
    this.pageIndex = 0;

    this.searchSubject.next("");

    this.loadActivityLogs();
  }

  previousPage(): void {
    if (this.currentPage > 0 && !this.loading) {
      this.currentPage--;
      this.pageIndex = this.currentPage;
      this.loadActivityLogs();
    }
  }

  nextPage(): void {
    if (
      this.currentPage + 1 < this.totalPages &&
      !this.loading
    ) {
      this.currentPage++;
      this.pageIndex = this.currentPage;
      this.loadActivityLogs();
    }
  }

  changePageSize(size: number | string): void {
    const newSize = Number(size);

    if (!Number.isFinite(newSize) || newSize <= 0) {
      return;
    }

    if (newSize === this.pageSize) {
      return;
    }

    this.pageSize = newSize;
    this.currentPage = 0;
    this.pageIndex = 0;

    this.loadActivityLogs();
  }

  refresh(): void {
    window.location.reload();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
