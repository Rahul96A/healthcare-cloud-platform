"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.startTelemetry = startTelemetry;
exports.shutdownTelemetry = shutdownTelemetry;
const api_1 = require("@opentelemetry/api");
const sdk_node_1 = require("@opentelemetry/sdk-node");
const exporter_trace_otlp_http_1 = require("@opentelemetry/exporter-trace-otlp-http");
const resources_1 = require("@opentelemetry/resources");
const semantic_conventions_1 = require("@opentelemetry/semantic-conventions");
const auto_instrumentations_node_1 = require("@opentelemetry/auto-instrumentations-node");
const config_1 = require("../../config/src");
let sdk;
function startTelemetry() {
    if (sdk)
        return;
    const config = (0, config_1.getConfig)();
    if (config.NODE_ENV !== 'production') {
        api_1.diag.setLogger(new api_1.DiagConsoleLogger(), api_1.DiagLogLevel.ERROR);
    }
    sdk = new sdk_node_1.NodeSDK({
        resource: new resources_1.Resource({
            [semantic_conventions_1.SEMRESATTRS_SERVICE_NAME]: config.SERVICE_NAME,
            [semantic_conventions_1.SEMRESATTRS_DEPLOYMENT_ENVIRONMENT]: config.NODE_ENV,
        }),
        traceExporter: config.OTEL_EXPORTER_OTLP_ENDPOINT
            ? new exporter_trace_otlp_http_1.OTLPTraceExporter({ url: config.OTEL_EXPORTER_OTLP_ENDPOINT })
            : undefined,
        instrumentations: [
            (0, auto_instrumentations_node_1.getNodeAutoInstrumentations)({
                '@opentelemetry/instrumentation-fs': { enabled: false },
            }),
        ],
    });
    sdk.start();
}
async function shutdownTelemetry() {
    if (sdk) {
        await sdk.shutdown();
        sdk = undefined;
    }
}
//# sourceMappingURL=index.js.map