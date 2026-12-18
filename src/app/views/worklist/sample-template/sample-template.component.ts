import { Component, EventEmitter, Output } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";

@Component({
  selector: "app-sample-template",
  templateUrl: "./sample-template.component.html",
  styleUrls: ["./sample-template.component.scss"],
})
export class SampleTemplateComponent {
  @Output() saveReport = new EventEmitter<Record<string, unknown>>();
  form: FormGroup;

  readonly sides = ["RIGHT", "LEFT"];
  readonly sutures = ["PRESENT", "ABSENT"];
  readonly focalities = ["SINGLE FOCUS", "MULTIFOCAL"];
  readonly configurations = ["ULCERATED", "ULCEROPROLIFERATIVE", "VERRUCOUS"];
  readonly extensions = ["SUBMUCOSA", "SUBCUTIS", "INTRINSIC SKELETAL MUSCLE"];
  readonly adjacentMucosaOptions = ["UNREMARKABLE", "DYSPLASIA"];
  readonly invasionOptions = ["PRESENT", "NOT IDENTIFIED"];
  readonly pniExtents = ["INTRATUMORAL", "EXTRATUMORAL"];

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({
      biopsyNo: [""],
      frozenSectionNo: [""],
      grossedBy: [""],
      grossedDate: [""],
      fsReportedBy: [""],
      finalReportBy: [""],
      specimenSide: ["RIGHT"],
      numberOfContainers: [""],
      tissueWle: [true],
      tissueLymphNode1: [false],
      tissueLymphNode1Details: [""],
      tissueLymphNode2: [false],
      tissueLymphNode2Details: [""],
      orientationSutures: ["PRESENT"],
      totalWleSpecimen: [""],
      partBuccalMucosa: [""],
      tumorLaterality: ["RIGHT"],
      grossTumorSite: [""],
      tumorFocality: ["SINGLE FOCUS"],
      tumorConfiguration: ["ULCERATED"],
      grossTumorSize: [""],
      grossAnterior: [""],
      grossPosterior: [""],
      grossSuperior: [""],
      grossInferior: [""],
      lymphNodeSpecimenType: ["MND"],
      totalLymphNodeSpecimen: [""],
      salivaryGlandMeasure: [""],
      muscleMeasure: [""],
      veinMeasure: [""],
      muscle: [""],
      vein: [""],
      salivaryGland: [""],
      lymphNodes: [""],
      sectionsTumor: [""],
      sectionAnterior: [""],
      sectionPosterior: [""],
      sectionSuperior: [""],
      sectionInferior: [""],
      fsMicroscopyReportedBy: [""],
      fsReport: [""],
      histologicType: ["SQUAMOUS CELL CARCINOMA"],
      histologicGrade: ["MODERATELY DIFFERENTIATED"],
      microscopicTumorSite: [""],
      tumorExtension: ["SUBMUCOSA"],
      adjacentMucosa: ["UNREMARKABLE"],
      worstPatternOfInvasion: [""],
      tumorThickness: [""],
      depthOfInvasion: [""],
      lymphovascularInvasion: ["NOT IDENTIFIED"],
      perineuralInvasion: ["NOT IDENTIFIED"],
      extentOfPni: ["INTRATUMORAL"],
      additionalPathologicFindings: [""],
      mucosalMarginsFree: [true],
      nearestMucosalDistance: [""],
      nearestMucosalMargin: [""],
      deepSoftTissueMarginDistance: [""],
      cervicalLevel: [""],
      positiveNodes: [""],
      examinedNodes: [""],
      largestMetastaticNode: [""],
      largestTumorDeposit: [""],
      extranodalExtension: ["NOT IDENTIFIED"],
      microscopicSalivaryGland: [""],
      opinion: ["SQUAMOUS CELL CARCINOMA, MODERATELY DIFFERENTIATED"],
      pStage: [""],
    });
  }

  submit(): void {
    this.saveReport.emit(this.form.getRawValue());
  }

  reset(): void {
    this.form.reset({
      tissueWle: true,
      tissueLymphNode1: false,
      tissueLymphNode2: false,
      specimenSide: "RIGHT",
      orientationSutures: "PRESENT",
      tumorLaterality: "RIGHT",
      tumorFocality: "SINGLE FOCUS",
      tumorConfiguration: "ULCERATED",
      lymphNodeSpecimenType: "MND",
      histologicType: "SQUAMOUS CELL CARCINOMA",
      histologicGrade: "MODERATELY DIFFERENTIATED",
      tumorExtension: "SUBMUCOSA",
      adjacentMucosa: "UNREMARKABLE",
      lymphovascularInvasion: "NOT IDENTIFIED",
      perineuralInvasion: "NOT IDENTIFIED",
      extentOfPni: "INTRATUMORAL",
      mucosalMarginsFree: true,
      extranodalExtension: "NOT IDENTIFIED",
      opinion: "SQUAMOUS CELL CARCINOMA, MODERATELY DIFFERENTIATED",
    });
  }
}
