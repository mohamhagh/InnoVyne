import * as dfd from "danfojs";
import * as ss from "simple-statistics";

export interface Profile {
  shape: {
    rows: number;
    columns: number;
  };
  dtypes: Record<string, string>;
  missing: Record<string, { count: number; pct: number }>;
  numeric_stats: Record<string, { min: number; max: number; mean: number; median: number; std: number; p05: number; p25: number; p75: number; p95: number }>;
  categorical_stats: Record<string, { unique: number; top_values: Record<string, number>; bottom_values: Record<string, number> }>;
  top_correlations: { col_1: string; col_2: string; corr: number }[];
  outliers: Record<string, number>;
  sample_rows: any[];
}

export async function profileDataset(df: dfd.DataFrame, sampleSize = 20) {
    const profile = {} as Profile;

  // Shape
  profile.shape = {
    rows: df.shape[0],
    columns: df.shape[1],
  };
  // Dtypes
  profile.dtypes = Object.fromEntries(
    df.columns.map((c, i) => [c, c.toLowerCase().includes('date') ? 'date' : df.ctypes.values[i]] as [string, string])
  );

  // Missing values
  profile.missing = {};
  for (const col of df.columns) {
    const series = df[col];
    const missingCount = series.isNa().sum();
    profile.missing[col] = {
      count: missingCount,
      pct: missingCount / df.shape[0],
    };
  }

  // Numeric columns
  const numericCols = df.columns.filter(
    (c) => df[c].dtype === "float32" || df[c].dtype === "int32"
  );

  profile.numeric_stats = {};
  for (const col of numericCols) {
    const values = df[col].dropNa().values;
    profile.numeric_stats[col] = {
      min: ss.min(values),
      max: ss.max(values),
      mean: ss.mean(values),
      median: ss.median(values),
      std: ss.standardDeviation(values),
      p05: ss.quantile(values, 0.05),
      p25: ss.quantile(values, 0.25),
      p75: ss.quantile(values, 0.75),
      p95: ss.quantile(values, 0.95),
    };
  }

  // Categorical columns
  const categoricalCols = df.columns.filter(
    (c) => !numericCols.includes(c)
  );

  profile.categorical_stats = {};
  for (const col of categoricalCols) {
    const sData = df[col].values
    const dataDict: Record<string, number> = {};
    for (let i = 0; i < sData.length; i++) {
        const val = sData[i];
        if (`${val}` in dataDict) {
            dataDict[`${val}`] = dataDict[`${val}`] + 1;
        } else {
            dataDict[`${val}`] = 1;
        }
    }

    const index = Object.keys(dataDict)

  const data = Object.values(dataDict);
  const vc = new dfd.Series(data, { index });
  const sortedVc = vc.sortValues();

    profile.categorical_stats[col] = {
      unique: vc.shape[0],
      top_values: dfd.toJSON(sortedVc.tail(5)) as Record<string, number>,
      bottom_values: dfd.toJSON(sortedVc.head(5)) as Record<string, number>,
    };
  }

  // Correlations (top)
  profile.top_correlations = [];
  for (let i = 0; i < numericCols.length; i++) {
    for (let j = i + 1; j < numericCols.length; j++) {
      const a = df[numericCols[i]].dropNa().values;
      const b = df[numericCols[j]].dropNa().values;
      if (a.length > 10 && b.length > 10) {
        const corr = ss.sampleCorrelation(a, b);
        profile.top_correlations.push({
          col_1: numericCols[i],
          col_2: numericCols[j],
          corr,
        });
      }
    }
  }

  profile.top_correlations.sort(
    (a, b) => Math.abs(b.corr) - Math.abs(a.corr)
  );
  profile.top_correlations = profile.top_correlations.slice(0, 10);

  // Outliers (IQR)
  profile.outliers = {};
  for (const col of numericCols) {
    const values = df[col].dropNa().values;
    const q1 = ss.quantile(values, 0.25);
    const q3 = ss.quantile(values, 0.75);
    const iqr = q3 - q1;
    const count = values.filter(
      (v:number) => v < q1 - 1.5 * iqr || v > q3 + 1.5 * iqr
    ).length;
    profile.outliers[col] = count;
  }
  const sample = await df.sample(Math.min(sampleSize, df.shape[0]));
  profile.sample_rows = dfd.toJSON(sample) as any[];

  return profile;
}