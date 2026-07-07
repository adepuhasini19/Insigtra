"""
Chart builder — optimised for large datasets.
Samples data before plotting to keep Plotly fast and responsive.
"""
import pandas as pd
import numpy as np
import plotly.express as px
import plotly.graph_objects as go
import json
from models.schemas import ChartData

PLOT_SAMPLE = 5_000   # max rows sent to Plotly for scatter/line charts


def _df_to_plotly(fig) -> dict:
    return json.loads(fig.to_json())


def _sample(df: pd.DataFrame, n: int = PLOT_SAMPLE) -> pd.DataFrame:
    if len(df) > n:
        return df.sample(n=n, random_state=42)
    return df


def build_line_chart(df: pd.DataFrame, x_col: str, y_col: str) -> ChartData:
    dfs = df[[x_col, y_col]].dropna().sort_values(x_col)
    # For line charts aggregate by date if too many points
    if len(dfs) > 500:
        try:
            dfs[x_col] = pd.to_datetime(dfs[x_col])
            dfs = dfs.set_index(x_col).resample("W")[y_col].mean().reset_index()
        except Exception:
            dfs = dfs.iloc[::max(1, len(dfs)//500)]

    fig = px.line(dfs, x=x_col, y=y_col,
                  title=f"{y_col} over {x_col}", template="plotly_white")
    fig.update_traces(line_color="#1A6B45", line_width=2.5)
    return ChartData(chart_type="line", title=f"{y_col} over {x_col}",
                     x_label=x_col, y_label=y_col, data=_df_to_plotly(fig))


def build_bar_chart(df: pd.DataFrame, x_col: str, y_col: str) -> ChartData:
    grouped = (df.groupby(x_col)[y_col]
               .mean()
               .reset_index()
               .sort_values(y_col, ascending=False)
               .head(20))   # top 20 categories max
    fig = px.bar(grouped, x=x_col, y=y_col,
                 title=f"Average {y_col} by {x_col}", template="plotly_white",
                 color_discrete_sequence=["#1A6B45"])
    return ChartData(chart_type="bar", title=f"Average {y_col} by {x_col}",
                     x_label=x_col, y_label=y_col, data=_df_to_plotly(fig))


def build_scatter_chart(df: pd.DataFrame, x_col: str, y_col: str,
                        color_col: str | None = None) -> ChartData:
    dfs = _sample(df[[c for c in [x_col, y_col, color_col] if c]].dropna())
    fig = px.scatter(dfs, x=x_col, y=y_col, color=color_col,
                     title=f"{x_col} vs {y_col}", template="plotly_white",
                     opacity=0.6,
                     color_discrete_sequence=px.colors.qualitative.Set2)
    return ChartData(chart_type="scatter", title=f"{x_col} vs {y_col}",
                     x_label=x_col, y_label=y_col, data=_df_to_plotly(fig))


def build_pie_chart(df: pd.DataFrame, cat_col: str) -> ChartData:
    counts = df[cat_col].value_counts().head(10).reset_index()
    counts.columns = [cat_col, "count"]
    fig = px.pie(counts, names=cat_col, values="count",
                 title=f"Distribution of {cat_col}", template="plotly_white",
                 color_discrete_sequence=px.colors.qualitative.Set2)
    return ChartData(chart_type="pie", title=f"Distribution of {cat_col}",
                     x_label=cat_col, y_label="count", data=_df_to_plotly(fig))


def build_correlation_heatmap(df: pd.DataFrame, numeric_cols: list[str]) -> ChartData:
    cols = numeric_cols[:12]   # cap at 12 cols
    corr = df[cols].corr().round(2)
    fig = go.Figure(data=go.Heatmap(
        z=corr.values, x=corr.columns.tolist(), y=corr.columns.tolist(),
        colorscale="RdYlGn", zmid=0,
        text=corr.values.round(2), texttemplate="%{text}", showscale=True,
    ))
    fig.update_layout(title="Correlation Heatmap", template="plotly_white", height=500)
    return ChartData(chart_type="heatmap", title="Correlation Heatmap",
                     x_label="", y_label="", data=_df_to_plotly(fig))


def build_histogram(df: pd.DataFrame, col: str) -> ChartData:
    dfs = _sample(df[[col]].dropna(), n=10_000)
    fig = px.histogram(dfs, x=col, nbins=40,
                       title=f"Distribution of {col}", template="plotly_white",
                       color_discrete_sequence=["#1A6B45"])
    return ChartData(chart_type="histogram", title=f"Distribution of {col}",
                     x_label=col, y_label="frequency", data=_df_to_plotly(fig))


def auto_build_charts(df: pd.DataFrame, suggestions: list[dict]) -> list[ChartData]:
    charts: list[ChartData] = []
    numeric_cols = df.select_dtypes(include="number").columns.tolist()

    for s in suggestions:
        try:
            t = s.get("type")
            x = s.get("x", "")
            y = s.get("y", "")
            if t == "line"    and x in df.columns and y in df.columns:
                charts.append(build_line_chart(df, x, y))
            elif t == "bar"   and x in df.columns and y in df.columns:
                charts.append(build_bar_chart(df, x, y))
            elif t == "scatter" and x in df.columns and y in df.columns:
                charts.append(build_scatter_chart(df, x, y))
            elif t == "pie"   and x in df.columns:
                charts.append(build_pie_chart(df, x))
            elif t == "heatmap" and len(numeric_cols) >= 2:
                charts.append(build_correlation_heatmap(df, numeric_cols))
        except Exception:
            continue

    # Histograms for first 3 numeric cols
    for col in numeric_cols[:3]:
        try:
            charts.append(build_histogram(df, col))
        except Exception:
            continue

    return charts
