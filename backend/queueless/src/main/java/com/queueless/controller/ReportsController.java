
package com.queueless.controller;

import com.queueless.dto.DailyReportResponse;
import com.queueless.dto.ReportBreakdownResponse;
import com.queueless.dto.ReportSummaryResponse;
import com.queueless.service.ReportsService;

import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.util.List;

@RestController
@RequestMapping("/api/admin/reports")
@PreAuthorize("hasRole('ADMIN')")
public class ReportsController {

    private final ReportsService reportsService;

    public ReportsController(ReportsService reportsService) {
        this.reportsService = reportsService;
    }

    @GetMapping("/summary")
    public ReportSummaryResponse getSummary() {
        return reportsService.getSummary();
    }

    @GetMapping("/banks")
    public List<ReportBreakdownResponse> getBankReport() {
        return reportsService.getBankReport();
    }

    @GetMapping("/branches")
    public List<ReportBreakdownResponse> getBranchReport() {
        return reportsService.getBranchReport();
    }

    @GetMapping("/services")
    public List<ReportBreakdownResponse> getServiceReport() {
        return reportsService.getServiceReport();
    }

    @GetMapping("/daily")
    public List<DailyReportResponse> getDailyReport() {
        return reportsService.getDailyReport();
    }

    @GetMapping("/export")
    public ResponseEntity<byte[]> exportReport(
            @RequestParam String type) {

        String csv;
        String filename;

        switch (type.toLowerCase()) {

            case "summary" -> {
                ReportSummaryResponse r =
                        reportsService.getSummary();

                csv = "Metric,Count\n"
                        + "Total Tokens," + r.totalTokens() + "\n"
                        + "Waiting," + r.waitingTokens() + "\n"
                        + "Called," + r.calledTokens() + "\n"
                        + "Serving," + r.servingTokens() + "\n"
                        + "Completed," + r.completedTokens() + "\n"
                        + "Cancelled," + r.cancelledTokens() + "\n"
                        + "Skipped," + r.skippedTokens() + "\n"
                        + "Active," + r.activeTokens();

                filename = "token-summary.csv";
            }

            case "banks", "branches", "services" -> {
                List<ReportBreakdownResponse> rows =
                        switch (type.toLowerCase()) {
                            case "banks" ->
                                    reportsService.getBankReport();
                            case "branches" ->
                                    reportsService.getBranchReport();
                            default ->
                                    reportsService.getServiceReport();
                        };

                StringBuilder sb = new StringBuilder(
                        "ID,Name,Total,Waiting,Called,Serving,"
                        + "Completed,Cancelled,Skipped\n");

                for (ReportBreakdownResponse r : rows) {
                    sb.append(r.id()).append(",")
                      .append(escape(r.name())).append(",")
                      .append(r.totalTokens()).append(",")
                      .append(r.waitingTokens()).append(",")
                      .append(r.calledTokens()).append(",")
                      .append(r.servingTokens()).append(",")
                      .append(r.completedTokens()).append(",")
                      .append(r.cancelledTokens()).append(",")
                      .append(r.skippedTokens()).append("\n");
                }

                csv = sb.toString();
                filename = type.toLowerCase() + "-report.csv";
            }

            case "daily" -> {
                List<DailyReportResponse> rows =
                        reportsService.getDailyReport();

                StringBuilder sb = new StringBuilder(
                        "Date,Total,Waiting,Called,Serving,"
                        + "Completed,Cancelled,Skipped\n");

                for (DailyReportResponse r : rows) {
                    sb.append(r.date()).append(",")
                      .append(r.totalTokens()).append(",")
                      .append(r.waitingTokens()).append(",")
                      .append(r.calledTokens()).append(",")
                      .append(r.servingTokens()).append(",")
                      .append(r.completedTokens()).append(",")
                      .append(r.cancelledTokens()).append(",")
                      .append(r.skippedTokens()).append("\n");
                }

                csv = sb.toString();
                filename = "daily-report.csv";
            }

            default -> {
                return ResponseEntity.badRequest().build();
            }
        }

        byte[] content =
                csv.getBytes(StandardCharsets.UTF_8);

        return ResponseEntity.ok()
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"" + filename + "\""
                )
                .contentType(
                        MediaType.parseMediaType("text/csv")
                )
                .contentLength(content.length)
                .body(content);
    }

    private String escape(String value) {
        if (value == null) {
            return "";
        }

        return "\"" + value.replace("\"", "\"\"") + "\"";
    }
}
