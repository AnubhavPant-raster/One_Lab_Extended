import { HttpClient } from "@angular/common/http";
import { Component } from "@angular/core";
import { FormBuilder } from "@angular/forms";
import { MatSnackBar } from "@angular/material/snack-bar";
import { TranslateService } from "@ngx-translate/core";
import { combineLatest, debounceTime, Observable, of, startWith } from "rxjs";
import { DateRangeFilter } from "src/app/supporting_files/shared/enums/date-range.enum";
import { HttpCoreApiService } from "src/app/supporting_files/shared/services/common/http-core-api.service";
import { lisBaseUrl } from "src/app/supporting_files/shared/util/constants";
import { FilterUtil } from "src/app/supporting_files/shared/util/filter-util";
import {
  mapToHttpParams,
  showErrorMessage,
} from "src/app/supporting_files/shared/util/raster-utils";

@Component({
  selector: "lis-piechart",
  templateUrl: "./piechart.component.html",
  styleUrls: ["./piechart.component.scss"],
})
export class PiechartComponent {
  chartOption: any;
  rawData: any[] = [];

  public filterUtil!: FilterUtil;
  public dashboardDtos!: Observable<any>;
  public transactionCollections: any = [];
  public loading = false;
  public chartData: any = [];
  private getTransactionCollectionsDtoUrl = lisBaseUrl + "getDashboardArray";

  constructor(
    public httpCoreApiService: HttpCoreApiService,
    public matSnackBar: MatSnackBar,
    private formBuilder: FormBuilder,
    public translateService: TranslateService,
  ) {
    this.filterUtil = new FilterUtil(
      formBuilder,
      matSnackBar,
      httpCoreApiService,
      true,
    );

    this.filterUtil.setDateRangeForDashboardList();
    this.filterUtil.setTodayDateAsInitialDate();
  }

  ngOnInit(): void {
    this.filterUtil.selectedCustomDate = DateRangeFilter.today;

    combineLatest([
      this.filterUtil.historyFilterFormGroup.valueChanges.pipe(
        startWith([]),
        debounceTime(200),
      ),
    ]).subscribe(() => {
      if (this.filterUtil.historyFilterFormGroup.valid) {
        this.loadDepartmentWiseCount();
      }
    });
    // this.loadChart();
    // const dataUrl = 'assets/json/chart.json'; // Update path if needed
    // this.http.get<any[]>(dataUrl).subscribe((data) => {
    //   this.rawData = data;
    //   this.initChart(data); // Initialize the chart with data
    // });
  }

  initChart(data: any[]) {
    const hospitals = [
      "Apollo Hospital",
      "Fortis Healthcare",
      "Max Healthcare",
      "AIIMS",
      "Medanta - The Medicity",
      "Kokilaben Dhirubhai Ambani Hospital",
      "Breach Candy Hospital",
      "Sree Chitra Tirunal Institute",
    ];

    const datasetWithFilters: any = [];
    const seriesList: any = [];

    // Generate datasets and series for each hospital
    hospitals.forEach((hospital) => {
      const datasetId = "dataset_" + hospital;
      datasetWithFilters.push({
        id: datasetId,
        fromDatasetId: "dataset_raw",
        transform: {
          type: "filter",
          config: {
            and: [
              { dimension: "Year", gte: 2000 },
              { dimension: "Hospital", "=": hospital },
            ],
          },
        },
      });
      seriesList.push({
        type: "line",
        datasetId: datasetId,
        showSymbol: false,
        name: hospital,
        endLabel: {
          show: true,
          formatter: (params: any) => {
            const year = params.data.Year;
            const revenue = params.data.Revenue;
            const hospitalName = params.data.Hospital || "Unknown Hospital";
            return `${hospitalName}: ${year} - ₹${revenue}`;
          },
        },
        labelLayout: {
          moveOverlap: "shiftY",
        },
        emphasis: {
          focus: "series",
        },
        encode: {
          x: "Year",
          y: "Revenue",
          label: ["Hospital", "Revenue"],
          itemName: "Year",
          tooltip: ["Revenue"],
        },
      });
    });

    // Chart options
    this.chartOption = {
      animationDuration: 10000,
      dataset: [
        {
          id: "dataset_raw",
          source: data,
        },
        ...datasetWithFilters,
      ],
      title: {
        text: "Yearly Revenue From Clients",
        textStyle: {
          fontFamily: "Open Sans, Helvetica Neue, sans-serif",
        },
      },
      tooltip: {
        order: "valueDesc",
        trigger: "axis",
      },
      xAxis: {
        type: "category",
        nameLocation: "middle",
      },
      yAxis: {
        name: "Revenue (₹)",
      },
      grid: {
        right: 140,
        top: 80,
      },
      series: seriesList,
    };
  }

  loadDepartmentWiseCount() {
    this.loading = true;
    this.httpCoreApiService.getOne(
      this.getTransactionCollectionsDtoUrl,
      (dashboardDtos: any) => {
        this.dashboardDtos = of(dashboardDtos);
        this.chartData = dashboardDtos[0];
        console.log(this.chartData.length);
        this.loadChart(dashboardDtos);
        this.loading = false;
      },
      (error) => {
        this.loading = false;
        showErrorMessage(this.matSnackBar, error);
      },
      mapToHttpParams(
        this.filterUtil.getHistoryFiltersParams(this.filterUtil.historyFilters),
      ),
    );
  }

  loadChart(data: any): void {
    const departments = data[0] || [];
    const counts = data[1] || [];

    const colors = [
      "#19A69A",
      "#55AFE0",
      "#A68BE0",
      "#E88EB9",
      "#F2C65A",
      "#70B98C",
    ];

    this.chartOption = {
      animation: true,
      animationDuration: 800,

      tooltip: {
        trigger: "axis",
        axisPointer: {
          type: "shadow",
        },
        formatter: (params: any) => {
          const item = params[0];
          return `${item.name}<br/><b>${item.value}</b> Samples`;
        },
      },

      grid: {
        left: "18%",
        right: "10%",
        top: "8%",
        bottom: "8%",
        containLabel: false,
      },

      xAxis: {
        type: "value",
        name: "",
        min: 0,
        axisLine: {
          show: false,
        },
        axisTick: {
          show: false,
        },
        splitLine: {
          show: true,
          lineStyle: {
            color: "#E9EEF5",
          },
        },
        axisLabel: {
          color: "#7B8492",
          fontSize: 11,
        },
      },

      yAxis: {
        type: "category",
        data: departments,
        inverse: true,

        axisLine: {
          show: false,
        },

        axisTick: {
          show: false,
        },

        axisLabel: {
          color: "#344054",
          fontSize: 12,
          fontWeight: 500,
          margin: 12,
        },
      },

      series: [
        {
          name: "Samples Collected",
          type: "bar",
          data: counts,

          barWidth: 15,

          showBackground: true,

          backgroundStyle: {
            color: "#F3F6FA",
            borderRadius: 10,
          },

          itemStyle: {
            borderRadius: [0, 10, 10, 0],

            color: (params: any) => {
              return colors[params.dataIndex % colors.length];
            },
          },

          label: {
            show: true,
            position: "right",
            color: "#344054",
            fontSize: 12,
            fontWeight: "bold",
          },
        },
      ],
    };
  }

  /**
   * @description - Reset to default filters.
   */
  public resetToDefaultFilters() {
    this.filterUtil.selectedCustomDateTypeIndex = 3;
    this.filterUtil.selectedCustomDate = DateRangeFilter.today;
    this.filterUtil.historyFilterFormGroup.reset();
    this.filterUtil.setTodayDateAsInitialDate();
  }
}
