import { Injectable } from "@angular/core";
import {
  HttpClient,
  HttpParams,
} from "@angular/common/http";
import { Observable } from "rxjs";

import { lisBaseUrl } from
  "src/app/supporting_files/shared/util/constants";

import { HttpCoreApiService } from
  "src/app/supporting_files/shared/services/common/http-core-api.service";

export interface ActivityLog {
  id: number;
  userId: number;
  username: string;
  activityType: string;
  moduleName: string;
  actionDescription: string;
  entityType: string;
  entityId: string;
  patientId: string;
  orderId: string;
  patientUhid: string;
  billNumber: string;
  patientName: string;
  oldValue: string;
  newValue: string;
  status: string;
  errorDetails: string;
  sourceSystem: string;
  destinationSystem: string;
  requestId: string;
  ipAddress: string;
  createdAt: string;
}

export interface ActivityLogPage {
  content: ActivityLog[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
}

export interface ActivityLogRequest {
  activityType: string;
  moduleName: string;
  actionDescription: string;
  entityType?: string;
  entityId?: string;
  patientId?: string;
  orderId?: string;
  patientUhid?: string;
  billNumber?: string;
  patientName?: string;
  oldValue?: string;
  newValue?: string;
  status?: string;
  errorDetails?: string;
  sourceSystem?: string;
  destinationSystem?: string;
  requestId?: string;
  ipAddress?: string;
}

export interface ActivityLogResponse extends ActivityLog {}

@Injectable({
  providedIn: "root",
})
export class ActivityLogService {
  constructor(
    private http: HttpClient,
    private httpCoreApiService: HttpCoreApiService
  ) {}

  // Create an activity log.
  createActivityLog(
    request: ActivityLogRequest
  ): Observable<ActivityLogResponse> {
    const headers =
      this.httpCoreApiService.setTokenInHeaders();

    return this.http.post<ActivityLogResponse>(
      `${lisBaseUrl}v1/activitylog/createActivityLog`,
      request,
      { headers }
    );
  }

  // Fetch activity logs using server-side pagination and optional search.
  getAllActivityLogs(
    page: number = 0,
    size: number = 20,
    search: string = ""
  ): Observable<ActivityLogPage> {
    let params = new HttpParams()
      .set("page", page.toString())
      .set("size", size.toString())
      .set("sort", "createdAt,desc");

    const searchValue = search.trim();

    // Only include the search parameter when a search term exists.
    if (searchValue) {
      params = params.set("search", searchValue);
    }

    const headers =
      this.httpCoreApiService.setTokenInHeaders();

    return this.http.get<ActivityLogPage>(
      `${lisBaseUrl}v1/activitylog/getAllActivityLogs`,
      {
        headers,
        params,
      }
    );
  }
}
