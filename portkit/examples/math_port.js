function complex_math(n, x, y) {
    function factorial(k) {
        if (k <= 1) return 1;
        return k * factorial(k - 1);
    }

    function fibonacci(k) {
        if (k <= 1) return k;
        return fibonacci(k - 1) + fibonacci(k - 2);
    }

    const div = y !== 0 ? x / y : 0;
    const power = x ** 2 + y ** 3;
    const base = (x + y) + (x - y) + x * y;
    return base + div + power + factorial(n) + fibonacci(n);
}
