clc; clear; close all;
f = @(t) 5*t.^2;
t = 2.5;
h = 0.5;

fwd = (f(t+h) - f(t)) / h;
bwd = (f(t) - f(t-h)) / h;
cen = (f(t+h) - f(t-h)) / (2*h);
exact = 10*t;

fprintf('Forward Difference = %.4f, Error = %.4f\n', fwd, abs(fwd-exact));
fprintf('Backward Difference = %.4f, Error = %.4f\n', bwd, abs(bwd-exact));
fprintf('Central Difference = %.4f, Error = %.4f\n', cen, abs(cen-exact));
fprintf('Exact Derivative = %.4f\n', exact);

time = linspace(0, 5, 100);
plot(time, f(time), 'b', 'LineWidth', 1.5); hold on;
plot(t, f(t), 'ro', 'MarkerFaceColor', 'r');
xlabel('Time (s)'); ylabel('Altitude (m)');
title('Rocket Altitude vs Time');
grid on; hold off;
