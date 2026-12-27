import java.io.*;
import java.nio.file.*;
import java.util.*;
import java.util.jar.*;
import java.security.cert.X509Certificate;

class CheckBundle {
    private static void require(boolean ok, String problem) {
        if (!ok) throw new IllegalStateException(problem);
    }

    static X509Certificate signer(Path bundle) throws Exception {
        X509Certificate certificate = null;
        try (JarFile jar = new JarFile(bundle.toFile(), true)) {
            var entries = jar.entries();
            var names = new HashSet<String>();
            while (entries.hasMoreElements()) {
                var entry = entries.nextElement();
                String name = entry.getName();
                require(names.add(name), "Duplicate entry: " + name);
                if (entry.isDirectory() || name.matches("(?i)META-INF/(MANIFEST[.]MF|[^/]+[.](RSA|DSA|EC|SF))")) continue;
                try (var stream = jar.getInputStream(entry)) {
                    stream.transferTo(OutputStream.nullOutputStream());
                }
                var signers = entry.getCodeSigners();
                require(signers != null && signers.length == 1, "Missing or ambiguous signature: " + name);
                var current = (X509Certificate) signers[0].getSignerCertPath().getCertificates().get(0);
                if (certificate == null) certificate = current;
                require(certificate.equals(current), "Mixed signers");
            }
            require(names.contains("base/manifest/AndroidManifest.xml") && certificate != null, "Not an Android bundle");
        }
        return certificate;
    }

    static void checkAssets(Path bundle, Path dist) throws IOException {
        try (JarFile jar = new JarFile(bundle.toFile(), true); var files = Files.walk(dist)) {
            for (String required : List.of("index.html","privacy.html")) {
                require(Files.isRegularFile(dist.resolve(required)), "Missing " + required);
            }
            for (Path file : files.filter(Files::isRegularFile).toList()) {
                String name = "base/assets/public/" + dist.relativize(file).toString().replace(File.separatorChar, '/');
                var entry = jar.getJarEntry(name);
                require(entry != null, "Missing " + name);
                try (var input = jar.getInputStream(entry)) {
                    require(Arrays.equals(input.readAllBytes(), Files.readAllBytes(file)), "Stale file: " + name);
                }
            }
            var plugins = jar.getJarEntry("base/assets/capacitor.plugins.json");
            require(plugins != null, "Missing Capacitor plugin list");
            try (var stream = jar.getInputStream(plugins)) {
                String registered = new String(stream.readAllBytes(), java.nio.charset.StandardCharsets.UTF_8);
                for (String pkg : List.of("@capacitor/app","@capacitor-community/admob","@capacitor/local-notifications","@capacitor/push-notifications")) {
                    require(registered.contains("\"" + pkg + "\""), "Missing " + pkg);
                }
            }
        }
    }

    public static void main(String[] args) throws Exception {
        require(args.length == 3, "Usage: java scripts/CheckBundle.java candidate.aab dist signed-reference.aab|--assets-only");
        Path bundle = Path.of(args[0]);
        checkAssets(bundle, Path.of(args[1]));
        if (args[2].equals("--assets-only")) {
            System.out.println("Bundle assets match. Upload signature NOT checked.");
            return;
        }
        var signed = signer(bundle);
        signed.checkValidity();
        require(signed.equals(signer(Path.of(args[2]))), "Upload certificate mismatch");
        System.out.println("Signed bundle verified against reference certificate and current web build.");
    }
}
