// src/utils/sampleData.js
// Provides realistic sample survey data for quick exploration and testing

export const SAMPLE_SURVEY_COLUMNS = [
  "Participant_ID",
  "Age",
  "Gender",
  "Group",
  "Q1_EnjoyLife",
  "Q2_FeelCalm",
  "Q3_FeelOverwhelmed", // Reverse scored candidate
  "Q4_SleepWell",
  "Q5_FeelTired",       // Reverse scored candidate
  "Q6_HighEnergy",
  "Pre_StressScore",
  "Post_StressScore"
];

export const SAMPLE_SURVEY_ROWS = [
  {
    Participant_ID: "P001",
    Age: 24,
    Gender: "Female",
    Group: "Treatment",
    Q1_EnjoyLife: 5,
    Q2_FeelCalm: 4,
    Q3_FeelOverwhelmed: 2,
    Q4_SleepWell: 4,
    Q5_FeelTired: 2,
    Q6_HighEnergy: 4,
    Pre_StressScore: 32,
    Post_StressScore: 18
  },
  {
    Participant_ID: "P002",
    Age: 29,
    Gender: "Male",
    Group: "Control",
    Q1_EnjoyLife: 3,
    Q2_FeelCalm: 3,
    Q3_FeelOverwhelmed: 4,
    Q4_SleepWell: 2,
    Q5_FeelTired: 4,
    Q6_HighEnergy: 2,
    Pre_StressScore: 30,
    Post_StressScore: 29
  },
  {
    Participant_ID: "P003",
    Age: 22,
    Gender: "Female",
    Group: "Treatment",
    Q1_EnjoyLife: 4,
    Q2_FeelCalm: 5,
    Q3_FeelOverwhelmed: 1,
    Q4_SleepWell: 5,
    Q5_FeelTired: 1,
    Q6_HighEnergy: 5,
    Pre_StressScore: 35,
    Post_StressScore: 15
  },
  {
    Participant_ID: "P004",
    Age: 35,
    Gender: "Male",
    Group: "Control",
    Q1_EnjoyLife: 2,
    Q2_FeelCalm: 2,
    Q3_FeelOverwhelmed: 5,
    Q4_SleepWell: 3,
    Q5_FeelTired: 5,
    Q6_HighEnergy: 2,
    Pre_StressScore: 28,
    Post_StressScore: 27
  },
  {
    Participant_ID: "P005",
    Age: 27,
    Gender: "Non-binary",
    Group: "Treatment",
    Q1_EnjoyLife: 5,
    Q2_FeelCalm: 4,
    Q3_FeelOverwhelmed: 2,
    Q4_SleepWell: 4,
    Q5_FeelTired: 2,
    Q6_HighEnergy: 4,
    Pre_StressScore: 31,
    Post_StressScore: 20
  },
  {
    Participant_ID: "P006",
    Age: 31,
    Gender: "Female",
    Group: "Control",
    Q1_EnjoyLife: 3,
    Q2_FeelCalm: 3,
    Q3_FeelOverwhelmed: 3,
    Q4_SleepWell: 3,
    Q5_FeelTired: 3,
    Q6_HighEnergy: 3,
    Pre_StressScore: 26,
    Post_StressScore: 25
  },
  {
    Participant_ID: "P007",
    Age: 26,
    Gender: "Male",
    Group: "Treatment",
    Q1_EnjoyLife: 4,
    Q2_FeelCalm: 4,
    Q3_FeelOverwhelmed: 2,
    Q4_SleepWell: 5,
    Q5_FeelTired: 2,
    Q6_HighEnergy: 5,
    Pre_StressScore: 34,
    Post_StressScore: 19
  },
  {
    Participant_ID: "P008",
    Age: 40,
    Gender: "Female",
    Group: "Control",
    Q1_EnjoyLife: 3,
    Q2_FeelCalm: 2,
    Q3_FeelOverwhelmed: 4,
    Q4_SleepWell: 2,
    Q5_FeelTired: 4,
    Q6_HighEnergy: 2,
    Pre_StressScore: 29,
    Post_StressScore: 30
  },
  {
    Participant_ID: "P009",
    Age: 23,
    Gender: "Female",
    Group: "Treatment",
    Q1_EnjoyLife: 5,
    Q2_FeelCalm: 5,
    Q3_FeelOverwhelmed: 1,
    Q4_SleepWell: 4,
    Q5_FeelTired: 1,
    Q6_HighEnergy: 4,
    Pre_StressScore: 33,
    Post_StressScore: 16
  },
  {
    Participant_ID: "P010",
    Age: 33,
    Gender: "Male",
    Group: "Treatment",
    Q1_EnjoyLife: 4,
    Q2_FeelCalm: 4,
    Q3_FeelOverwhelmed: 2,
    Q4_SleepWell: 4,
    Q5_FeelTired: 3,
    Q6_HighEnergy: 4,
    Pre_StressScore: 29,
    Post_StressScore: 21
  }
];

export function getSampleDataset() {
  return {
    fileName: "Sample_Psychometrics_Survey.xlsx",
    columns: [...SAMPLE_SURVEY_COLUMNS],
    rows: JSON.parse(JSON.stringify(SAMPLE_SURVEY_ROWS)),
    scales: [
      {
        id: "sample-scale-1",
        name: "Wellbeing_Index",
        columns: ["Q1_EnjoyLife", "Q2_FeelCalm", "Q3_FeelOverwhelmed", "Q4_SleepWell", "Q5_FeelTired", "Q6_HighEnergy"],
        valueMap: { "1": 1, "2": 2, "3": 3, "4": 4, "5": 5 },
        reverseCols: ["Q3_FeelOverwhelmed", "Q5_FeelTired"],
        method: "sum",
        min: 1,
        max: 5
      }
    ]
  };
}
