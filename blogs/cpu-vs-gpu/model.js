"use strict";
// Rates are effective, hypothetical parameters, not specifications or benchmarks.
function estimate({
  N,
  ops,
  cores,
  simd,
  clock,
  issue,
  cpuBW,
  coreBW,
  sms,
  lanes,
  gclock,
  gissue,
  gpuBW,
  smBW,
  link,
  launch,
  transferLatency,
  resident,
  mixed,
  bytesPerPixel = 8,
}) {
  const bytes = bytesPerPixel * N; // RGBA8 read + write, no write allocation modeled
  const cpuCompute =
    (ops * Math.ceil(N / (cores * simd))) / (clock * issue * 1000);
  const cpuEffective = Math.min(cpuBW, cores * coreBW);
  const cpuMemory = bytes / (cpuEffective * 1000);
  const gpuCompute =
    (ops * Math.ceil(N / (sms * lanes)) * (1 + mixed)) /
    (gclock * gissue * 1000);
  const gpuEffective = Math.min(gpuBW, sms * smBW);
  const gpuMemory = bytes / (gpuEffective * 1000);
  const transfer = resident ? 0 : transferLatency + (4 * N) / (link * 1000);
  return {
    cpu: {
      setup: 0,
      compute: Math.max(cpuCompute, cpuMemory),
      arithmetic: cpuCompute,
      memory: cpuMemory,
      bandwidth: cpuEffective,
      back: 0,
    },
    gpu: {
      setup: transfer + launch,
      compute: Math.max(gpuCompute, gpuMemory),
      arithmetic: gpuCompute,
      memory: gpuMemory,
      bandwidth: gpuEffective,
      back: transfer,
    },
    transfer,
    launch,
    bytes,
  };
}
if (typeof module !== "undefined") module.exports = estimate;
