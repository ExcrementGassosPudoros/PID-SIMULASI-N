/**
 * D3.js GB LCD Visualization - Professional PID Response
 */

function initChart() {
    const svg = d3.select("#pid-chart");
    const container = svg.node().parentElement;
    const colors = {
        dark: "#0f380f",
        med: "#306230",
        light: "#8bac0f",
        bg: "#8ba10f"
    };

    function draw() {
        const rect = container.getBoundingClientRect();
        if (rect.width === 0) return;

        svg.attr("width", rect.width).attr("height", rect.height);
        svg.selectAll("*").remove();

        const history = window.appState.history;
        if (history.length < 2) return;

        const margin = { top: 25, right: 15, bottom: 25, left: 40 };
        const width = rect.width - margin.left - margin.right;
        const height = rect.height - margin.top - margin.bottom;

        const g = svg.append("g")
            .attr("transform", `translate(${margin.left},${margin.top})`);

        // Scales
        const x = d3.scaleLinear()
            .domain([0, history.length - 1])
            .range([0, width]);

        const yMin = d3.min(history, d => Math.min(d.pv, d.setpoint)) * 0.9;
        const yMax = d3.max(history, d => Math.max(d.pv, d.setpoint)) * 1.1;

        const y = d3.scaleLinear()
            .domain([Math.max(0, yMin), yMax])
            .range([height, 0]);

        // Grid Lines
        g.append("g")
            .attr("class", "grid")
            .call(d3.axisLeft(y)
                .ticks(5)
                .tickSize(-width)
                .tickFormat("")
            )
            .style("stroke-dasharray", "2,2")
            .style("stroke", colors.med)
            .style("opacity", 0.3);

        // Setpoint Path (Dashed)
        const setpointLine = d3.line()
            .x((d, i) => x(i))
            .y(d => y(d.setpoint));

        g.append("path")
            .datum(history)
            .attr("fill", "none")
            .attr("stroke", colors.med)
            .attr("stroke-width", 1.5)
            .attr("stroke-dasharray", "5,5")
            .attr("d", setpointLine);

        // Process Variable Path (Solid Professional)
        const pvLine = d3.line()
            .x((d, i) => x(i))
            .y(d => y(d.pv))
            .curve(d3.curveMonotoneX);

        g.append("path")
            .datum(history)
            .attr("fill", "none")
            .attr("stroke", colors.dark)
            .attr("stroke-width", 3)
            .attr("d", pvLine);

        // Axes
        const xAxis = d3.axisBottom(x).ticks(5).tickFormat("");
        const yAxis = d3.axisLeft(y).ticks(5).tickFormat(d3.format(".0f"));

        g.append("g")
            .attr("transform", `translate(0,${height})`)
            .call(xAxis)
            .style("color", colors.dark);

        g.append("g")
            .call(yAxis)
            .style("color", colors.dark)
            .style("font-size", "8px")
            .style("font-family", "'Press Start 2P'");

        // Labels
        g.append("text")
            .attr("x", width / 2)
            .attr("y", -10)
            .attr("text-anchor", "middle")
            .style("font-size", "7px")
            .style("fill", colors.dark)
            .text("PID RESPONSE (REAL-TIME)");
    }

    d3.timer(draw);
}

document.addEventListener('DOMContentLoaded', initChart);
