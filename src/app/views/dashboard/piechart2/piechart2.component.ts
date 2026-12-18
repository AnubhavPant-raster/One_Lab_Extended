import { Component, OnInit } from "@angular/core";
import { FormBuilder } from "@angular/forms";
import { MatSnackBar } from "@angular/material/snack-bar";
import { TranslateService } from "@ngx-translate/core";

import { DateRangeFilter } from "src/app/supporting_files/shared/enums/date-range.enum";
import { HttpCoreApiService } from "src/app/supporting_files/shared/services/common/http-core-api.service";
import { FilterUtil } from "src/app/supporting_files/shared/util/filter-util";

@Component({
  selector: "lis-piechart2",
  templateUrl: "./piechart2.component.html",
  styleUrls: ["./piechart2.component.scss"],
})
export class Piechart2Component implements OnInit {
  public pieChartOption: any = {};
  public filterUtil!: FilterUtil;

  // Demonstration data.
  // Replace with your actual Test Report API response when available.
  public testData : any[] = [];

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
    this.loadLabTestChart();
  }

  public loadLabTestChart(): void {
    // Do not render a chart when there is no data.
    if (!this.testData || this.testData.length === 0) {
      this.pieChartOption = {};
      return;
    }

    const totalTests = this.testData.reduce(
      (total, item) => total + item.value,
      0,
    );

    this.pieChartOption = {
      color: ["#4CAF50", "#42A5F5", "#F4C542", "#E76F7A"],

      tooltip: {
        trigger: "item",
        formatter: "{b}: {c} ({d}%)",
      },

      legend: {
        orient: "vertical",
        right: "5%",
        top: "middle",
        itemWidth: 10,
        itemHeight: 10,
        itemGap: 18,
        textStyle: {
          fontSize: 12,
          color: "#344054",
        },
        formatter: (name: string) => {
          const item = this.testData.find((test) => test.name === name);

          if (!item) return name;

          const percentage = ((item.value / totalTests) * 100).toFixed(0);

          return `${name}   ${percentage}% (${item.value})`;
        },
      },

      title: {
        text: totalTests.toString(),
        subtext: "Tests",
        left: "35%",
        top: "39%",
        textAlign: "center",
        textStyle: {
          fontSize: 26,
          fontWeight: "bold",
          color: "#1D2939",
        },
        subtextStyle: {
          fontSize: 12,
          color: "#667085",
        },
      },

      series: [
        {
          name: "Test Report",
          type: "pie",
          radius: ["48%", "72%"],
          center: ["35%", "53%"],

          itemStyle: {
            borderRadius: 5,
            borderColor: "#ffffff",
            borderWidth: 3,
          },

          label: {
            show: false,
          },

          emphasis: {
            scale: true,
            scaleSize: 8,
          },

          labelLine: {
            show: false,
          },

          data: this.testData,
        },
      ],
    };
  }

  public resetToDefaultFilters(): void {
    this.filterUtil.selectedCustomDateTypeIndex = 3;
    this.filterUtil.selectedCustomDate = DateRangeFilter.today;
    this.filterUtil.historyFilterFormGroup.reset();
    this.filterUtil.setInitialDate();
  }
}
