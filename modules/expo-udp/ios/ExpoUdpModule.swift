import ExpoModulesCore
import Network

public class ExpoUdpModule: Module {
  private var sockets: [Int: UdpSocketWrapper] = [:]
  private var nextId = 1

  public func definition() -> ModuleDefinition {
    Name("ExpoUdp")

    Events("onUdpMessage")

    AsyncFunction("createSocket") { (port: Int) -> Int in
      let id = self.nextId
      self.nextId += 1
      let wrapper = UdpSocketWrapper(id: id, port: UInt16(port)) { [weak self] data, address, port in
        self?.sendEvent("onUdpMessage", [
          "socketId": id,
          "data": Array(data),
          "address": address,
          "port": port,
        ])
      }
      self.sockets[id] = wrapper
      try wrapper.bind()
      return id
    }

    Function("setBroadcast") { (socketId: Int, enabled: Bool) in
      self.sockets[socketId]?.setBroadcast(enabled)
    }

    Function("send") { (socketId: Int, data: [UInt8], address: String, port: Int) in
      self.sockets[socketId]?.send(Data(data), to: address, port: UInt16(port))
    }

    Function("closeSocket") { (socketId: Int) in
      self.sockets[socketId]?.close()
      self.sockets.removeValue(forKey: socketId)
    }
  }
}

private class UdpSocketWrapper {
  let id: Int
  let port: UInt16
  private var connection: NWConnection?
  private var listener: NWListener?
  private let onMessage: (Data, String, Int) -> Void
  private let queue = DispatchQueue(label: "expo.udp.socket")

  init(id: Int, port: UInt16, onMessage: @escaping (Data, String, Int) -> Void) {
    self.id = id
    self.port = port
    self.onMessage = onMessage
  }

  func bind() throws {
    let params = NWParameters.udp
    params.allowLocalEndpointReuse = true

    if port > 0 {
      listener = try NWListener(using: params, on: NWEndpoint.Port(rawValue: port)!)
    } else {
      listener = try NWListener(using: params)
    }

    listener?.newConnectionHandler = { [weak self] connection in
      self?.handleIncoming(connection)
    }

    listener?.stateUpdateHandler = { state in
      // Handle state changes if needed
    }

    listener?.start(queue: queue)
  }

  func setBroadcast(_ enabled: Bool) {
    // NWConnection handles broadcast automatically on iOS
  }

  func send(_ data: Data, to address: String, port: UInt16) {
    let host = NWEndpoint.Host(address)
    let port = NWEndpoint.Port(rawValue: port)!
    let endpoint = NWEndpoint.hostPort(host: host, port: port)

    let params = NWParameters.udp
    params.allowLocalEndpointReuse = true

    let conn = NWConnection(to: endpoint, using: params)
    conn.start(queue: queue)
    conn.send(content: data, completion: .contentProcessed({ error in
      conn.cancel()
    }))
  }

  func close() {
    listener?.cancel()
    listener = nil
    connection?.cancel()
    connection = nil
  }

  private func handleIncoming(_ connection: NWConnection) {
    connection.start(queue: queue)
    receiveLoop(connection)
  }

  private func receiveLoop(_ connection: NWConnection) {
    connection.receiveMessage { [weak self] data, context, isComplete, error in
      if let data = data, !data.isEmpty {
        var address = ""
        var port = 0
        if case let .hostPort(host, p) = connection.currentPath?.remoteEndpoint {
          address = "\(host)"
          port = Int(p.rawValue)
        }
        self?.onMessage(data, address, port)
      }
      if error == nil {
        self?.receiveLoop(connection)
      }
    }
  }
}
