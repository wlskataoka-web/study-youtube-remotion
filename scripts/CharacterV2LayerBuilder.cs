using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Imaging;
using System.IO;
using System.Runtime.InteropServices;

public static class CharacterV2LayerBuilder
{
    public static void Build(string sourceDir, string outputDir, double left, double top, double right, double bottom)
    {
        Directory.CreateDirectory(outputDir);

        using (var baseSource = LoadArgb(Path.Combine(sourceDir, "base.png")))
        using (var baseClean = RemoveCheckerBackground(baseSource))
        {
            baseClean.Save(Path.Combine(outputDir, "base.png"), ImageFormat.Png);

            foreach (var state in new[] {"close", "open"})
            {
                var mouthPath = GetMouthPath(sourceDir, state);
                using (var mouthSource = LoadArgb(mouthPath))
                using (var mouthClean = RemoveCheckerBackground(mouthSource))
                using (var mouthLayer = BuildMouthLayer(baseClean, mouthClean, left, top, right, bottom))
                {
                    mouthLayer.Save(Path.Combine(outputDir, "mouth-" + state + ".png"), ImageFormat.Png);
                }
            }
        }
    }

    private static string GetMouthPath(string dir, string state)
    {
        var hyphen = Path.Combine(dir, "mouth-" + state + ".png");
        if (File.Exists(hyphen))
        {
            return hyphen;
        }

        var underscore = state == "close" ? "mouth_closed.png" : "mouth_open.png";
        return Path.Combine(dir, underscore);
    }

    private static Bitmap LoadArgb(string path)
    {
        using (var source = new Bitmap(path))
        {
            var copy = new Bitmap(source.Width, source.Height, PixelFormat.Format32bppArgb);
            using (var graphics = Graphics.FromImage(copy))
            {
                graphics.DrawImage(source, 0, 0, source.Width, source.Height);
            }

            return copy;
        }
    }

    private static Bitmap RemoveCheckerBackground(Bitmap source)
    {
        var width = source.Width;
        var height = source.Height;
        int stride;
        var bytes = ReadBytes(source, out stride);
        var visited = new bool[width * height];
        var queue = new Queue<int>();

        for (var x = 0; x < width; x++)
        {
            queue.Enqueue(x);
            queue.Enqueue((height - 1) * width + x);
        }

        for (var y = 0; y < height; y++)
        {
            queue.Enqueue(y * width);
            queue.Enqueue(y * width + width - 1);
        }

        while (queue.Count > 0)
        {
            var index = queue.Dequeue();
            if (index < 0 || index >= visited.Length || visited[index])
            {
                continue;
            }

            visited[index] = true;
            var x = index % width;
            var y = index / width;
            var offset = y * stride + x * 4;

            if (!IsCheckerBackground(bytes, offset))
            {
                continue;
            }

            bytes[offset + 3] = 0;

            if (x > 0) queue.Enqueue(index - 1);
            if (x < width - 1) queue.Enqueue(index + 1);
            if (y > 0) queue.Enqueue(index - width);
            if (y < height - 1) queue.Enqueue(index + width);
        }

        return WriteBytes(width, height, bytes, stride);
    }

    private static bool IsCheckerBackground(byte[] bytes, int offset)
    {
        var b = bytes[offset];
        var g = bytes[offset + 1];
        var r = bytes[offset + 2];
        var a = bytes[offset + 3];

        if (a < 250)
        {
            return true;
        }

        var max = Math.Max(r, Math.Max(g, b));
        var min = Math.Min(r, Math.Min(g, b));
        return (max - min <= 3 && min >= 240) || (max - min <= 8 && min >= 120 && max <= 180);
    }

    private static Bitmap BuildMouthLayer(Bitmap baseImage, Bitmap mouthImage, double left, double top, double right, double bottom)
    {
        var width = baseImage.Width;
        var height = baseImage.Height;
        int baseStride;
        int mouthStride;
        var baseBytes = ReadBytes(baseImage, out baseStride);
        var mouthBytes = ReadBytes(mouthImage, out mouthStride);
        var outputStride = width * 4;
        var outputBytes = new byte[outputStride * height];

        var x1 = Math.Max(0, (int)Math.Floor(width * left));
        var y1 = Math.Max(0, (int)Math.Floor(height * top));
        var x2 = Math.Min(width, (int)Math.Ceiling(width * (1 - right)));
        var y2 = Math.Min(height, (int)Math.Ceiling(height * (1 - bottom)));

        for (var y = y1; y < y2; y++)
        {
            for (var x = x1; x < x2; x++)
            {
                var baseOffset = y * baseStride + x * 4;
                var mouthOffset = y * mouthStride + x * 4;
                var outputOffset = y * outputStride + x * 4;
                var delta =
                    Math.Abs(baseBytes[baseOffset] - mouthBytes[mouthOffset]) +
                    Math.Abs(baseBytes[baseOffset + 1] - mouthBytes[mouthOffset + 1]) +
                    Math.Abs(baseBytes[baseOffset + 2] - mouthBytes[mouthOffset + 2]) +
                    Math.Abs(baseBytes[baseOffset + 3] - mouthBytes[mouthOffset + 3]);

                if (mouthBytes[mouthOffset + 3] > 0 && delta > 30)
                {
                    outputBytes[outputOffset] = mouthBytes[mouthOffset];
                    outputBytes[outputOffset + 1] = mouthBytes[mouthOffset + 1];
                    outputBytes[outputOffset + 2] = mouthBytes[mouthOffset + 2];
                    outputBytes[outputOffset + 3] = mouthBytes[mouthOffset + 3];
                }
            }
        }

        return WriteBytes(width, height, outputBytes, outputStride);
    }

    private static byte[] ReadBytes(Bitmap bitmap, out int stride)
    {
        var rect = new Rectangle(0, 0, bitmap.Width, bitmap.Height);
        var data = bitmap.LockBits(rect, ImageLockMode.ReadOnly, PixelFormat.Format32bppArgb);
        try
        {
            stride = Math.Abs(data.Stride);
            var bytes = new byte[stride * bitmap.Height];
            Marshal.Copy(data.Scan0, bytes, 0, bytes.Length);
            return bytes;
        }
        finally
        {
            bitmap.UnlockBits(data);
        }
    }

    private static Bitmap WriteBytes(int width, int height, byte[] bytes, int sourceStride)
    {
        var bitmap = new Bitmap(width, height, PixelFormat.Format32bppArgb);
        var rect = new Rectangle(0, 0, width, height);
        var data = bitmap.LockBits(rect, ImageLockMode.WriteOnly, PixelFormat.Format32bppArgb);
        try
        {
            var targetStride = Math.Abs(data.Stride);
            if (targetStride == sourceStride)
            {
                Marshal.Copy(bytes, 0, data.Scan0, bytes.Length);
            }
            else
            {
                for (var y = 0; y < height; y++)
                {
                    Marshal.Copy(bytes, y * sourceStride, IntPtr.Add(data.Scan0, y * data.Stride), Math.Min(sourceStride, targetStride));
                }
            }
        }
        finally
        {
            bitmap.UnlockBits(data);
        }

        return bitmap;
    }
}
