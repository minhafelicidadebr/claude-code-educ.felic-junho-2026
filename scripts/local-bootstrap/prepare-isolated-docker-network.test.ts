import { describe, expect, it } from "vitest";
import {
  buildNetworkCreateArgs,
  assessEgressCanary,
  ISOLATED_NETWORK_NAME,
  ISOLATION_LABEL,
  ISOLATION_LABEL_VALUE,
  LOOPBACK_BINDING_OPTION,
  validateContainerIsolation,
  validateIsolatedNetwork,
} from "./prepare-isolated-docker-network";

const validNetwork = () => ({
  Name: ISOLATED_NETWORK_NAME,
  Id: "synthetic-network-id",
  Driver: "bridge",
  Scope: "local",
  Internal: true,
  Labels: { [ISOLATION_LABEL]: ISOLATION_LABEL_VALUE },
  Options: { [LOOPBACK_BINDING_OPTION]: "127.0.0.1" },
  Containers: {},
});

const validContainer = () => ({
  Config: { Env: ["APP_ENV=local"] },
  HostConfig: {
    NetworkMode: ISOLATED_NETWORK_NAME,
    PortBindings: { "54321/tcp": [{ HostIp: "127.0.0.1", HostPort: "54321" }] },
    Privileged: false,
  },
  Mounts: [],
  NetworkSettings: {
    Networks: { [ISOLATED_NETWORK_NAME]: { NetworkID: "synthetic-network-id" } },
    Ports: { "54321/tcp": [{ HostIp: "127.0.0.1", HostPort: "54321" }] },
  },
});

describe("disposable Docker network profile", () => {
  it("requests a project-scoped internal bridge and loopback-only published ports", () => {
    const args = buildNetworkCreateArgs();

    expect(args).toContain("--internal");
    expect(args).toContain("--driver");
    expect(args).toContain("bridge");
    expect(args).toContain(`${LOOPBACK_BINDING_OPTION}=127.0.0.1`);
    expect(args).toContain(`${ISOLATION_LABEL}=${ISOLATION_LABEL_VALUE}`);
    expect(args.at(-1)).toBe(ISOLATED_NETWORK_NAME);
  });

  it("accepts only an empty internal network with the expected loopback and project label", () => {
    expect(validateIsolatedNetwork(validNetwork())).toEqual([]);
  });

  it("rejects a network with external routing enabled", () => {
    expect(validateIsolatedNetwork({ ...validNetwork(), Internal: false })).toContain(
      "network must be internal (no default external route)",
    );
  });

  it("fails closed if Docker inspection omits the network ID", () => {
    expect(validateIsolatedNetwork({ ...validNetwork(), Id: "" })).toContain(
      "Docker did not return the isolated network ID",
    );
  });

  it("rejects wildcard port binding and an unlabelled network", () => {
    const invalid = {
      ...validNetwork(),
      Labels: {},
      Options: { [LOOPBACK_BINDING_OPTION]: "0.0.0.0" },
    };

    expect(validateIsolatedNetwork(invalid)).toEqual(
      expect.arrayContaining([
        "published ports must bind to 127.0.0.1",
        "network is missing the expected project profile label",
      ]),
    );
  });

  it("does not reuse a network that already has attached containers", () => {
    expect(validateIsolatedNetwork({ ...validNetwork(), Containers: { existing: {} } })).toContain(
      "refusing to reuse a network that already has attached containers",
    );
  });

  it("does not call a failed probe isolation when the host or local controls also fail", () => {
    expect(
      assessEgressCanary({
        hostCanReachCanary: false,
        postgresCanReachInternalControl: false,
        edgeCanReachInternalControl: true,
        postgresExternalProbe: "blocked",
        edgeExternalProbe: "blocked",
      }).state,
    ).toBe("INCONCLUSIVE");
  });

  it("passes only when host and both local controls work but both runtime probes are blocked", () => {
    expect(
      assessEgressCanary({
        hostCanReachCanary: true,
        postgresCanReachInternalControl: true,
        edgeCanReachInternalControl: true,
        postgresExternalProbe: "blocked",
        edgeExternalProbe: "blocked",
      }).state,
    ).toBe("PASS");
  });

  it("fails if either Postgres or Edge Runtime reaches the external canary", () => {
    expect(
      assessEgressCanary({
        hostCanReachCanary: true,
        postgresCanReachInternalControl: true,
        edgeCanReachInternalControl: true,
        postgresExternalProbe: "reachable",
        edgeExternalProbe: "blocked",
      }).state,
    ).toBe("FAIL");
  });

  it("does not pass when a runtime canary has not been executed", () => {
    expect(
      assessEgressCanary({
        hostCanReachCanary: true,
        postgresCanReachInternalControl: true,
        edgeCanReachInternalControl: true,
        postgresExternalProbe: "blocked",
        edgeExternalProbe: "not-run",
      }).state,
    ).toBe("INCONCLUSIVE");
  });

  it("accepts a container on only the project network with loopback-only published ports", () => {
    expect(validateContainerIsolation(validContainer())).toEqual([]);
  });

  it("rejects extra networks, host mode, and wildcard port bindings", () => {
    const baseline = validContainer();
    const invalid = {
      ...baseline,
      HostConfig: {
        ...baseline.HostConfig,
        NetworkMode: "host",
        PortBindings: { "54321/tcp": [{ HostIp: "0.0.0.0", HostPort: "54321" }] },
      },
      NetworkSettings: {
        ...baseline.NetworkSettings,
        Networks: { ...baseline.NetworkSettings.Networks, bridge: {} },
      },
    };

    expect(validateContainerIsolation(invalid)).toEqual(
      expect.arrayContaining([
        "container uses host or another container network namespace",
        `container must attach only to ${ISOLATED_NETWORK_NAME}`,
        "published port 54321/tcp is not bound only to 127.0.0.1",
      ]),
    );
  });

  it("rejects privileged capabilities, proxy variables, host gateway aliases, and Docker socket mounts", () => {
    const baseline = validContainer();
    const invalid = {
      ...baseline,
      Config: { Env: [...baseline.Config.Env, "HTTPS_PROXY=http://host.docker.internal:8080"] },
      HostConfig: {
        ...baseline.HostConfig,
        Privileged: true,
        CapAdd: ["NET_ADMIN"],
        ExtraHosts: ["host.docker.internal:host-gateway"],
      },
      Mounts: [{ Source: "/var/run/docker.sock", Destination: "/var/run/docker.sock" }],
    };

    expect(validateContainerIsolation(invalid)).toEqual(
      expect.arrayContaining([
        "privileged containers can bypass network controls",
        "container has a capability that can alter network or host isolation",
        "container has a configured outbound proxy path",
        "container has a host gateway alias that could bypass network isolation",
        "container can control the Docker daemon through a mounted socket",
      ]),
    );
  });
});
