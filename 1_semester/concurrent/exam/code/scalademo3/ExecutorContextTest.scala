import scala.concurrent.ExecutionContext

object ExecutorContextTest extends App{
  val executor = ExecutionContext.global
  executor.execute(new Runnable {
    override def run(): Unit = print("in thread")
  })
  Thread.sleep(5000)
}

