clear; clc; close all;
v0 = 20; d_brake = 4; d_target = 35;
f = @(t) v0*t - 0.5*d_brake*t.^2 - d_target;
a = 0; b = 5; e = 1e-4; n = 50;

for i = 1:n
    c = (a + b) / 2;
    if abs(f(c)) < e || abs(b - a) < e
        break;
    end
    if f(a) * f(c) < 0
        b = c;
    else
        a = c;
    end
end
fprintf('Root = %.6f found in %d iterations\n', c, i);

t = linspace(0, 5, 200);
dist = v0*t - 0.5*d_brake*t.^2;
plot(t, dist, 'b', 'LineWidth', 1.5); hold on;
yline(d_target, 'k--');
plot(c, d_target, 'ro', 'MarkerFaceColor', 'r');
xlabel('Time (s)'); ylabel('Distance (m)');
title('Bisection Method - Car Distance vs Time');
grid on; hold off;
