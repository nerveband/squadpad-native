package expo.modules.udp

import android.content.Context
import android.net.wifi.WifiManager
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.net.DatagramPacket
import java.net.DatagramSocket
import java.net.InetAddress
import kotlin.concurrent.thread

class ExpoUdpModule : Module() {
  private val sockets = mutableMapOf<Int, UdpSocketWrapper>()
  private var nextId = 1

  override fun definition() = ModuleDefinition {
    Name("ExpoUdp")

    Events("onUdpMessage")

    AsyncFunction("createSocket") { port: Int ->
      val id = nextId++
      val wrapper = UdpSocketWrapper(id, port) { data, address, remotePort ->
        sendEvent("onUdpMessage", mapOf(
          "socketId" to id,
          "data" to data.toList(),
          "address" to address,
          "port" to remotePort,
        ))
      }
      sockets[id] = wrapper
      wrapper.bind()
      id
    }

    Function("setBroadcast") { socketId: Int, enabled: Boolean ->
      sockets[socketId]?.setBroadcast(enabled)
    }

    Function("send") { socketId: Int, data: List<Int>, address: String, port: Int ->
      sockets[socketId]?.send(
        ByteArray(data.size) { data[it].toByte() },
        address,
        port
      )
    }

    Function("closeSocket") { socketId: Int ->
      sockets[socketId]?.close()
      sockets.remove(socketId)
    }
  }

  private inner class UdpSocketWrapper(
    val id: Int,
    val port: Int,
    val onMessage: (ByteArray, String, Int) -> Unit
  ) {
    private var socket: DatagramSocket? = null
    private var multicastLock: WifiManager.MulticastLock? = null
    @Volatile private var receiving = false

    fun bind() {
      socket = if (port > 0) DatagramSocket(port) else DatagramSocket()
      receiving = true
      startReceiving()
    }

    fun setBroadcast(enabled: Boolean) {
      socket?.broadcast = enabled
      if (enabled) {
        val context = appContext.reactContext ?: return
        val wifi = context.applicationContext.getSystemService(Context.WIFI_SERVICE) as? WifiManager
        multicastLock = wifi?.createMulticastLock("expo-udp-$id")
        multicastLock?.setReferenceCounted(true)
        multicastLock?.acquire()
      } else {
        multicastLock?.release()
        multicastLock = null
      }
    }

    fun send(data: ByteArray, address: String, port: Int) {
      thread {
        try {
          val addr = InetAddress.getByName(address)
          val packet = DatagramPacket(data, data.size, addr, port)
          socket?.send(packet)
        } catch (e: Exception) {
          // Send errors are non-fatal for game controller
        }
      }
    }

    fun close() {
      receiving = false
      multicastLock?.release()
      multicastLock = null
      socket?.close()
      socket = null
    }

    private fun startReceiving() {
      thread {
        val buffer = ByteArray(1024)
        while (receiving) {
          try {
            val packet = DatagramPacket(buffer, buffer.size)
            socket?.receive(packet)
            val data = buffer.copyOf(packet.length)
            val address = packet.address.hostAddress ?: ""
            val port = packet.port
            onMessage(data, address, port)
          } catch (e: Exception) {
            if (receiving) {
              // Socket was closed or error occurred
              break
            }
          }
        }
      }
    }
  }
}
