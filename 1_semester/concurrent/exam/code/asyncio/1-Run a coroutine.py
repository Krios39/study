import asyncio
import time


async def custom_coro(delay, what):
    await asyncio.sleep(delay)
    print(what)

async def main():
    print(f"started at {time.strftime('%X')}")

    await asyncio.gather(custom_coro(1, ' ===> First Call '), custom_coro(2, ' ===> Second Call'))

    print(f"finished at {time.strftime('%X')}")



loop = asyncio.get_event_loop()
loop.run_until_complete(main())






