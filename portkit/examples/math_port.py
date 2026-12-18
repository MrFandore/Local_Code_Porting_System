def complex_math(n, x, y):
    def factorial(k):
        if k <= 1:
            return 1
        return k * factorial(k - 1)

    def fibonacci(k):
        if k <= 1:
            return k
        return fibonacci(k - 1) + fibonacci(k - 2)

    div = x / y if y != 0 else 0
    power = x ** 2 + y ** 3
    base = (x + y) + (x - y) + x * y
    return base + div + power + factorial(n) + fibonacci(n)
